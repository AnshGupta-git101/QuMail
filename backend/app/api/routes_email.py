from fastapi import APIRouter, HTTPException

from app.core.logging import get_logger
from app.core.session import get_session
from app.schemas.email import SendEmailRequest, SendEmailResponse, InboxResponse, InboxItem
from app.services.email_service import (
    send_email,
    fetch_inbox,
    AuthenticationError,
    EmailServiceError,
)
from app.services.mock_key_manager import MockKeyManager
from app.services.key_manager import KeyBankExhausted, KeyNotFound, KeyAlreadyConsumed
from app.services.encryption_service import (
    encrypt_level2,
    encrypt_level3,
    serialize_envelope,
    parse_envelope,
    decrypt_envelope,
    PlaintextTooLarge,
    DecryptionError,
)

from collections import defaultdict
from datetime import datetime, timezone

router = APIRouter(prefix="/api/emails", tags=["emails"])
logger = get_logger(__name__)
km = MockKeyManager()

SUBJECT_PREFIX = {2: "[QuMail L2]", 3: "[QuMail L3]"}
_DEMO_INBOXES: dict[str, list[dict]] = defaultdict(list)



def _require_session(token: str):
    session = get_session(token)
    if session is None:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return session


def _subject_with_prefix(subject: str, security_level: int) -> str:
    prefix = SUBJECT_PREFIX.get(security_level)
    if not prefix or subject.startswith(prefix):
        return subject
    return f"{prefix} {subject}"


def _prepare_secure_body(
    plaintext: str,
    security_level: int,
    sender: str,
    recipient: str,
) -> tuple[str, str]:
    """Reserve a QKD key and encrypt the body.

    Returns (serialized envelope, key_id). The reserved key is NOT consumed
    here: the caller consumes it only after the SMTP send succeeds, and
    releases it if the send fails — so a failed send never wastes a key.
    """
    try:
        key_record = km.reserve_key(sender, recipient)
    except KeyBankExhausted:
        try:
            km.generate_bank(sender, recipient, 50, 1024)
            key_record = km.reserve_key(sender, recipient)
        except Exception as e:
            raise HTTPException(
                status_code=409,
                detail=f"No available QKD keys for {recipient} and auto-generation failed."
            ) from e

    try:
        if security_level == 2:
            envelope = encrypt_level2(
                plaintext,
                key_record.key_material,
                key_record.key_id,
                sender,
                recipient,
            )
        else:
            envelope = encrypt_level3(
                plaintext,
                key_record.key_material,
                key_record.key_id,
                sender,
                recipient,
            )
    except PlaintextTooLarge as e:
        km.release_key(sender, key_record.key_id)
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception:
        km.release_key(sender, key_record.key_id)
        raise

    return serialize_envelope(envelope), key_record.key_id



import re
import json

def _process_inbox_body(raw_body: str, owner_email: str) -> dict:
    """Detect QuMail envelope in raw MIME body and decrypt when possible."""
    stripped = raw_body.strip()
    
    def make_preview(text: str) -> str:
        clean = re.sub(r'<[^>]+>', ' ', text)
        return clean.strip()[:200]
    if not stripped.startswith("{"):
        return {
            "preview": make_preview(raw_body),
            "body": raw_body,
            "raw_ciphertext": raw_body,
            "security_level": 1,
            "key_id": None,
            "decryption_status": "plain",
        }

    try:
        envelope = parse_envelope(stripped)
    except DecryptionError:
        return {
            "preview": make_preview(raw_body),
            "body": raw_body,
            "raw_ciphertext": raw_body,
            "security_level": 1,
            "key_id": None,
            "decryption_status": "plain",
        }

    key_id = envelope.get("key_id")
    security_level = envelope.get("security_level", 1)

    try:
        key_record = km.get_key_by_id(owner_email, key_id)
        plaintext = decrypt_envelope(envelope, key_record.key_material)
        try:
            km.consume_key(owner_email, key_id)
        except KeyAlreadyConsumed:
            pass

        body = plaintext
        attachments = []
        try:
            payload_data = json.loads(plaintext)
            if isinstance(payload_data, dict) and "body" in payload_data:
                body = payload_data["body"]
                attachments = payload_data.get("attachments", [])
        except json.JSONDecodeError:
            pass
            
        return {
            "preview": make_preview(body),
            "body": body,
            "raw_ciphertext": stripped,
            "security_level": security_level,
            "key_id": key_id,
            "decryption_status": "verified",
            "attachments": attachments,
        }
    except KeyNotFound:
        return {
            "preview": "[Encrypted — key not found in your Key Manager]",
            "body": "[Encrypted — key not found in your Key Manager]",
            "raw_ciphertext": stripped,
            "security_level": security_level,
            "key_id": key_id,
            "decryption_status": "key_not_found",
        }
    except DecryptionError as e:
        logger.warning("inbox decrypt failed for key_id=%s: %s", key_id, e)
        return {
            "preview": "[Decryption failed — message may be tampered or wrong key]",
            "body": "[Decryption failed — message may be tampered or wrong key]",
            "raw_ciphertext": stripped,
            "security_level": security_level,
            "key_id": key_id,
            "decryption_status": "failed",
        }


@router.post("/send", response_model=SendEmailResponse)
async def send(payload: SendEmailRequest) -> SendEmailResponse:
    session = _require_session(payload.session_token)

    key_id: str | None = None
    raw_body: str | None = None
    body = payload.body
    subject = payload.subject
    attachments_dict = [
        {"filename": a.filename, "content_type": a.content_type, "data": a.data}
        for a in (payload.attachments or [])
    ]

    if payload.security_level in (2, 3):
        if attachments_dict:
            body_to_encrypt = json.dumps({"body": payload.body, "attachments": attachments_dict})
        else:
            body_to_encrypt = payload.body
            
        body, key_id = _prepare_secure_body(
            body_to_encrypt,
            payload.security_level,
            session.email,
            payload.recipient,
        )
        raw_body = body
        subject = _subject_with_prefix(subject, payload.security_level)

    send_is_html = payload.is_html if payload.security_level == 1 else False
    send_attachments = attachments_dict if payload.security_level == 1 else None

    try:
        if session.access_token:
            send_email(
                session.email,
                session.access_token,
                payload.recipient,
                subject,
                body,
                is_html=send_is_html,
                attachments=send_attachments,
                is_oauth=True
            )
        else:
            send_email(
                session.email,
                session.app_password,
                payload.recipient,
                subject,
                body,
                is_html=send_is_html,
                attachments=send_attachments,
                is_oauth=False
            )
    except AuthenticationError as e:
        if key_id:
            km.release_key(session.email, key_id)
        raise HTTPException(status_code=401, detail=str(e))
    except EmailServiceError as e:
        if key_id:
            km.release_key(session.email, key_id)
        logger.error("send failed: %s", e)
        raise HTTPException(status_code=502, detail="Failed to send email")

    # SMTP accepted the message — only now is the one-time QKD key consumed.
    if key_id:
        km.consume_key(session.email, key_id)

    sender_email = session.email.lower().strip()
    recip_email = payload.recipient.lower().strip()

    if recip_email.endswith("@example.com") or sender_email.endswith("@example.com"):
        _DEMO_INBOXES[recip_email].insert(
            0,
            {
                "id": f"demo-{len(_DEMO_INBOXES[recip_email]) + 1}",
                "from": session.email,
                "subject": subject,
                "date": datetime.now(timezone.utc).strftime("%H:%M"),
                "body": body,
            },
        )

    return SendEmailResponse(
        success=True,
        message="Email sent",
        security_level=payload.security_level,
        key_id=key_id,
        raw_body=raw_body,
    )


@router.get("/inbox", response_model=InboxResponse)
async def inbox(session_token: str, limit: int = 20) -> InboxResponse:
    session = _require_session(session_token)
    try:
        if session.access_token:
            messages = fetch_inbox(session.email, session.access_token, limit, is_oauth=True)
        else:
            messages = fetch_inbox(session.email, session.app_password, limit, is_oauth=False)
    except AuthenticationError as e:
        raise HTTPException(status_code=401, detail=str(e))
    except EmailServiceError as e:
        logger.error("inbox fetch failed: %s", e)
        raise HTTPException(status_code=502, detail="Failed to fetch inbox")

    user_email = session.email.lower().strip()
    demo_msgs = _DEMO_INBOXES.get(user_email, [])
    combined_messages = demo_msgs + messages


    items = []
    for m in combined_messages:
        processed = _process_inbox_body(m["body"], session.email)
        items.append(
            InboxItem(
                id=m["id"],
                from_=m["from"],
                subject=m["subject"],
                date=m["date"],
                preview=processed["preview"],
                body=processed["body"],
                raw_ciphertext=processed["raw_ciphertext"],
                security_level=processed["security_level"],
                key_id=processed["key_id"],
                decryption_status=processed["decryption_status"],
                attachments=processed.get("attachments"),
            )
        )
    return InboxResponse(emails=items)

