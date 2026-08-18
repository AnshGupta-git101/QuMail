from fastapi import APIRouter, HTTPException
import os
import requests
from dotenv import load_dotenv
load_dotenv()

from app.core.logging import get_logger
from app.core.session import create_session, delete_session
from app.schemas.auth import ConnectRequest, ConnectResponse, LogoutRequest
from app.services.email_service import verify_credentials, AuthenticationError, EmailServiceError
from app.services.mock_key_manager import MockKeyManager
from app.services.encryption_service import encrypt_level2, encrypt_level3, serialize_envelope
from app.api.routes_email import _DEMO_INBOXES

router = APIRouter(prefix="/api/auth", tags=["auth"])
logger = get_logger(__name__)
km = MockKeyManager()

DEMO_ACCOUNTS = {
    "alice@example.com": "demo-app-password",
    "bob@example.com": "demo-app-password",
}

_DEMO_SEEDED = set()

DEMO_EMAILS_DATA = [
    {
        "sender": "bob@example.com",
        "recipient": "alice@example.com",
        "subject": "Welcome to QuMail - Quantum Secured Email",
        "body": "Hi Alice, Welcome to QuMail! Your emails are now protected by quantum key distribution. Each message uses a unique encryption key derived from simulated QKD. Best, Bob",
        "level": 1,
    },
    {
        "sender": "alice@example.com",
        "recipient": "bob@example.com",
        "subject": "[QuMail L2] Project Quantum - Meeting Notes",
        "body": "Hi Bob, Here are the meeting notes from today. We discussed the QKD integration timeline and the Phase 2 deployment schedule. The key generation module is performing well. Regards, Alice",
        "level": 2,
    },
    {
        "sender": "bob@example.com",
        "recipient": "alice@example.com",
        "subject": "[QuMail L3] Classified: Encryption Benchmark Results",
        "body": "Alice, The OTP-XOR benchmark results are impressive. Level 3 achieved perfect secrecy on all test cases. Key consumption rate is within acceptable limits. This is classified information - do not forward. Bob",
        "level": 3,
    },
    {
        "sender": "alice@example.com",
        "recipient": "bob@example.com",
        "subject": "[QuMail L2] Re: Key Management Update",
        "body": "Bob, Updated the key bank with 200 new key pairs. The MockKeyManager is now using AES-256-GCM with HKDF-SHA256 key derivation. All existing tests pass. Alice",
        "level": 2,
    },
    {
        "sender": "bob@example.com",
        "recipient": "alice@example.com",
        "subject": "Weekend Hiking Trip Plans",
        "body": "Hey Alice! Are you free this Saturday? I was thinking we could go to the mountain trail near the campus. Weather looks good. Let me know! Bob",
        "level": 1,
    },
    {
        "sender": "alice@example.com",
        "recipient": "bob@example.com",
        "subject": "[QuMail L3] Security Audit Report - CONFIDENTIAL",
        "body": "Bob, Final security audit complete. All three encryption levels passed. Level 1 (TLS), Level 2 (AES-256-GCM), and Level 3 (OTP-XOR) all verified. No vulnerabilities found. This report is for internal use only. Alice",
        "level": 3,
    },
    {
        "sender": "bob@example.com",
        "recipient": "alice@example.com",
        "subject": "Hackathon Presentation Slides",
        "body": "Alice, Attached the latest version of our SIH presentation. Slides cover: 1) QKD simulation, 2) Three security levels, 3) Real-time comparison demo, 4) Deployment architecture. Let me know if you need changes. Bob",
        "level": 1,
    },
]


def _seed_demo_inboxes(sender_email: str, recipient_email: str):
    from datetime import datetime, timezone
    from app.services.encryption_service import encrypt_level2, encrypt_level3, serialize_envelope

    if sender_email in _DEMO_SEEDED and recipient_email in _DEMO_SEEDED:
        return

    for demo in DEMO_EMAILS_DATA:
        s = demo["sender"].lower()
        r = demo["recipient"].lower()
        if s == sender_email or r == recipient_email or s == recipient_email or r == sender_email:
            body = demo["body"]
            level = demo["level"]
            subject = demo["subject"]

            if level in (2, 3):
                try:
                    key_record = km.reserve_key(s, r)
                except Exception:
                    km.generate_bank(s, r, 50, 1024)
                    key_record = km.reserve_key(s, r)

                if level == 2:
                    envelope = encrypt_level2(body, key_record.key_material, key_record.key_id, s, r)
                else:
                    envelope = encrypt_level3(body, key_record.key_material, key_record.key_id, s, r)

                body = serialize_envelope(envelope)
                km.consume_key(s, key_record.key_id)

            target_inbox = r
            _DEMO_INBOXES[target_inbox].insert(0, {
                "id": f"demo-{target_inbox}-{len(_DEMO_INBOXES[target_inbox]) + 1}",
                "from": s,
                "subject": subject,
                "date": datetime.now(timezone.utc).strftime("%H:%M"),
                "body": body,
            })

    _DEMO_SEEDED.add(sender_email)
    _DEMO_SEEDED.add(recipient_email)


GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")

@router.post("/connect", response_model=ConnectResponse)
async def connect(payload: ConnectRequest) -> ConnectResponse:
    clean_email = payload.email.strip().lower()
    clean_password = payload.app_password.replace(" ", "")

    access_token = None
    refresh_token = None

    if clean_email == "google-oauth-login" or clean_password.startswith("4/"):
        if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
            raise HTTPException(
                status_code=503,
                detail="Google OAuth is not configured on this server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables."
            )
        auth_code = payload.app_password
        
        token_url = "https://oauth2.googleapis.com/token"
        data = {
            "code": auth_code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": "postmessage",
            "grant_type": "authorization_code",
        }
        resp = requests.post(token_url, data=data)
        if resp.status_code != 200:
            raise HTTPException(
                status_code=401,
                detail=f"Google OAuth Error: {resp.text}"
            )
        token_data = resp.json()
        access_token = token_data.get("access_token")
        refresh_token = token_data.get("refresh_token")
        
        userinfo_resp = requests.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        if userinfo_resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Failed to fetch user info.")
        
        clean_email = userinfo_resp.json().get("email").lower()
        clean_password = "" 
        
        # For OAuth we already confirmed token validity via Google's token
        # exchange and userinfo endpoints — skip the redundant SMTP+IMAP check.
        pass
    else:
        try:
            verify_credentials(clean_email, clean_password, is_oauth=False)
        except AuthenticationError as e:
            raise HTTPException(status_code=401, detail=str(e))
        except EmailServiceError as e:
            logger.error("connect failed: %s", e)
            raise HTTPException(status_code=502, detail=str(e))

    token = create_session(clean_email, clean_password, access_token, refresh_token)
    return ConnectResponse(success=True, account=clean_email, session_token=token)


@router.post("/demo-token", response_model=ConnectResponse)
async def demo_token(payload: ConnectRequest) -> ConnectResponse:
    email = payload.email.lower().strip()
    if email not in DEMO_ACCOUNTS:
        raise HTTPException(status_code=400, detail=f"Demo account not found. Available: {list(DEMO_ACCOUNTS.keys())}")

    password = DEMO_ACCOUNTS[email]
    peer = "bob@example.com" if email == "alice@example.com" else "alice@example.com"

    try:
        status = km.get_status(email, peer)
        if status.get("available_keys", 0) < 10:
            km.generate_bank(email, peer, 100, 1024)
    except Exception:
        km.generate_bank(email, peer, 100, 1024)

    _seed_demo_inboxes(email, peer)

    token = create_session(email, password)
    logger.info("Demo session created for %s", email)
    return ConnectResponse(success=True, account=email, session_token=token)


@router.post("/logout")
async def logout(payload: LogoutRequest) -> dict:
    delete_session(payload.session_token)
    return {"success": True}
