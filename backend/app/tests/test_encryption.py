import os
import pytest

from app.services.encryption_service import (
    encrypt_level1,
    decrypt_level1,
    encrypt_level2,
    decrypt_level2,
    encrypt_level3,
    decrypt_level3,
    parse_envelope,
    serialize_envelope,
    decrypt_envelope,
    PlaintextTooLarge,
    DecryptionError,
)

SENDER, RECEIVER = "alice@example.com", "bob@example.com"


def test_level1_returns_original_body():
    body = "Hello Bob, this is a plain message."
    assert decrypt_level1(encrypt_level1(body)) == body


def test_level2_roundtrip_returns_exact_utf8_text():
    key = os.urandom(1024)
    plaintext = "Quantum-aided AES message with unicode: caf\u00e9 \u2764"
    envelope = encrypt_level2(plaintext, key, "key-001", SENDER, RECEIVER)
    assert envelope["algorithm"] == "AES-256-GCM"
    assert decrypt_level2(envelope, key) == plaintext


def test_level2_fresh_nonce_every_call():
    key = os.urandom(1024)
    e1 = encrypt_level2("same message", key, "key-001", SENDER, RECEIVER)
    e2 = encrypt_level2("same message", key, "key-002", SENDER, RECEIVER)
    assert e1["nonce_b64"] != e2["nonce_b64"]


def test_level2_tampered_ciphertext_fails_authentication():
    key = os.urandom(1024)
    envelope = encrypt_level2("secret", key, "key-001", SENDER, RECEIVER)
    tampered = dict(envelope)
    tampered["ciphertext_b64"] = tampered["ciphertext_b64"][:-4] + "AAAA"
    with pytest.raises(DecryptionError):
        decrypt_level2(tampered, key)


def test_level2_tampered_nonce_fails_authentication():
    key = os.urandom(1024)
    envelope = encrypt_level2("secret", key, "key-001", SENDER, RECEIVER)
    tampered = dict(envelope)
    tampered["nonce_b64"] = tampered["nonce_b64"][:-4] + "AAAA"
    with pytest.raises(DecryptionError):
        decrypt_level2(tampered, key)


def test_level3_roundtrip_returns_exact_original_bytes():
    key = os.urandom(1024)
    plaintext = "Short OTP message"
    envelope = encrypt_level3(plaintext, key, "key-002", SENDER, RECEIVER)
    assert envelope["algorithm"] == "OTP-XOR"
    assert decrypt_level3(envelope, key) == plaintext


def test_level3_rejects_plaintext_longer_than_key():
    key = os.urandom(16)  # tiny key
    long_message = "x" * 100
    with pytest.raises(PlaintextTooLarge):
        encrypt_level3(long_message, key, "key-003", SENDER, RECEIVER)


def test_level3_wrong_key_does_not_silently_succeed():
    key_a = os.urandom(1024)
    key_b = os.urandom(1024)
    envelope = encrypt_level3("hello", key_a, "key-004", SENDER, RECEIVER)
    # Wrong key almost never decodes as valid UTF-8 -> DecryptionError.
    # (Not cryptographically guaranteed, but overwhelmingly likely, and
    # this is a documented OTP limitation: no built-in authentication.)
    try:
        result = decrypt_level3(envelope, key_b)
        assert result != "hello"
    except DecryptionError:
        pass


def test_envelope_parser_rejects_unsupported_version():
    bad = serialize_envelope({"qumail_version": "9.9", "algorithm": "AES-256-GCM"})
    with pytest.raises(DecryptionError):
        parse_envelope(bad)


def test_envelope_parser_rejects_unsupported_algorithm():
    bad = serialize_envelope({"qumail_version": "1.0", "algorithm": "ROT13"})
    with pytest.raises(DecryptionError):
        parse_envelope(bad)


def test_envelope_parser_rejects_malformed_json():
    with pytest.raises(DecryptionError):
        parse_envelope("{not valid json")


def test_decrypt_envelope_dispatches_by_algorithm():
    key = os.urandom(1024)
    env2 = encrypt_level2("aes msg", key, "k1", SENDER, RECEIVER)
    env3 = encrypt_level3("otp msg", key, "k2", SENDER, RECEIVER)
    assert decrypt_envelope(env2, key) == "aes msg"
    assert decrypt_envelope(env3, key) == "otp msg"
