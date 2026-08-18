"""Integration tests for Level 1, Level 2 (AES-GCM QKD), and Level 3 (OTP QKD) secure email workflows."""
import json
import os
import tempfile
import pytest
from fastapi import HTTPException

os.environ["DATABASE_PATH"] = tempfile.mktemp(suffix=".db")

from app.db.database import init_db, db_session  # noqa: E402
from app.services.mock_key_manager import MockKeyManager  # noqa: E402
from app.api.routes_email import (  # noqa: E402
    _prepare_secure_body,
    _process_inbox_body,
    _subject_with_prefix,
    km,
)

ALICE = "alice@example.com"
BOB = "bob@example.com"


@pytest.fixture(autouse=True)
def setup_db():
    init_db()
    with db_session() as conn:
        conn.execute("DELETE FROM qkd_keys")
    # Pre-generate 5 paired keys (1024 bytes each) between Alice and Bob
    km.generate_bank(ALICE, BOB, count=5, key_size_bytes=1024)
    yield



def test_subject_with_prefix():
    assert _subject_with_prefix("Meeting", 2) == "[QuMail L2] Meeting"
    assert _subject_with_prefix("Meeting", 3) == "[QuMail L3] Meeting"
    assert _subject_with_prefix("[QuMail L2] Meeting", 2) == "[QuMail L2] Meeting"
    assert _subject_with_prefix("Meeting", 1) == "Meeting"


def test_prepare_secure_body_level2():
    plaintext = "Confidential Level 2 Message"
    body_json, key_id = _prepare_secure_body(plaintext, 2, ALICE, BOB)
    assert key_id is not None
    envelope = json.loads(body_json)
    assert envelope["qumail_version"] == "1.0"
    assert envelope["security_level"] == 2
    assert envelope["algorithm"] == "AES-256-GCM"
    assert envelope["key_id"] == key_id
    assert envelope["sender_qkd_id"] == ALICE
    assert envelope["receiver_qkd_id"] == BOB


def test_prepare_secure_body_level3():
    plaintext = "Highly Classified OTP Message"
    body_json, key_id = _prepare_secure_body(plaintext, 3, ALICE, BOB)
    assert key_id is not None
    envelope = json.loads(body_json)
    assert envelope["qumail_version"] == "1.0"
    assert envelope["security_level"] == 3
    assert envelope["algorithm"] == "OTP-XOR"
    assert envelope["key_id"] == key_id


def test_prepare_secure_body_plaintext_too_large():
    # Attempt to send OTP message > 1024 bytes
    oversized = "X" * 2000
    initial_status = km.get_status(ALICE, BOB)
    with pytest.raises(HTTPException) as exc_info:
        _prepare_secure_body(oversized, 3, ALICE, BOB)
    assert exc_info.value.status_code == 400
    # Key should be released back to available
    after_status = km.get_status(ALICE, BOB)
    assert after_status["available_keys"] == initial_status["available_keys"]


def test_prepare_secure_body_exhausted_key_bank():
    # Use up available keys
    for _ in range(5):
        _prepare_secure_body("short", 2, ALICE, BOB)

    with pytest.raises(HTTPException) as exc_info:
        _prepare_secure_body("one more", 2, ALICE, BOB)
    assert exc_info.value.status_code == 409


def test_process_inbox_body_level1_plain():
    raw = "Standard unencrypted email body"
    res = _process_inbox_body(raw, BOB)
    assert res["security_level"] == 1
    assert res["decryption_status"] == "plain"
    assert res["preview"] == raw[:200]


def test_end_to_end_level2_send_and_receive():
    plaintext = "Secret QKD AES message for Bob"
    body_json, key_id = _prepare_secure_body(plaintext, 2, ALICE, BOB)

    # Bob processes incoming email body
    res = _process_inbox_body(body_json, BOB)
    assert res["security_level"] == 2
    assert res["key_id"] == key_id
    assert res["decryption_status"] == "verified"
    assert res["preview"] == plaintext[:200]


def test_end_to_end_level3_send_and_receive():
    plaintext = "Top secret OTP message for Bob"
    body_json, key_id = _prepare_secure_body(plaintext, 3, ALICE, BOB)

    # Bob processes incoming email body
    res = _process_inbox_body(body_json, BOB)
    assert res["security_level"] == 3
    assert res["key_id"] == key_id
    assert res["decryption_status"] == "verified"
    assert res["preview"] == plaintext[:200]


def test_process_inbox_body_key_not_found():
    # Create envelope with unknown key_id
    envelope = {
        "qumail_version": "1.0",
        "security_level": 2,
        "algorithm": "AES-256-GCM",
        "key_id": "non-existent-key-id",
        "sender_qkd_id": ALICE,
        "receiver_qkd_id": BOB,
        "nonce_b64": "AAAA",
        "salt_b64": "AAAA",
        "ciphertext_b64": "AAAA",
        "created_at": "2026-08-15T00:00:00Z",
    }
    raw = json.dumps(envelope)
    res = _process_inbox_body(raw, BOB)
    assert res["decryption_status"] == "key_not_found"
    assert "key not found" in res["preview"].lower()


def test_process_inbox_body_tampered_ciphertext():
    body_json, key_id = _prepare_secure_body("Original text", 2, ALICE, BOB)
    envelope = json.loads(body_json)
    envelope["ciphertext_b64"] = envelope["ciphertext_b64"][:-4] + "ZZZZ"
    tampered_json = json.dumps(envelope)

    res = _process_inbox_body(tampered_json, BOB)
    assert res["decryption_status"] == "failed"
    assert "tampered" in res["preview"].lower()


def test_failed_send_releases_reserved_key(monkeypatch):
    """A key must NOT be consumed when SMTP send fails; it returns to available."""
    import asyncio

    from app.api import routes_email as routes
    from app.core.session import create_session
    from app.services.email_service import EmailServiceError

    token = create_session(ALICE, "demo-app-password")
    before = km.get_status(ALICE, BOB)["available_keys"]

    def boom(*args, **kwargs):
        raise EmailServiceError("SMTP down")

    monkeypatch.setattr(routes, "send_email", boom)

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(
            routes.send(
                routes.SendEmailRequest(
                    session_token=token,
                    recipient=BOB,
                    subject="Hi",
                    body="Secret",
                    security_level=2,
                )
            )
        )
    assert exc_info.value.status_code == 502
    assert km.get_status(ALICE, BOB)["available_keys"] == before
