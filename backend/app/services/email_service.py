"""Gmail SMTP/IMAP + MIME handling. Isolated from encryption/KM code, per
the DOCX's architecture boundaries — this module only knows how to move
bytes over SMTP/IMAP; it never decides what those bytes mean."""
import imaplib
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.header import decode_header
from email import message_from_bytes
from email.message import Message
import base64

SMTP_HOST, SMTP_PORT = "smtp.gmail.com", 587
IMAP_HOST, IMAP_PORT = "imap.gmail.com", 993


class EmailServiceError(Exception):
    pass


class AuthenticationError(EmailServiceError):
    pass


def generate_oauth2_string(username: str, access_token: str) -> str:
    auth_string = f"user={username}\1auth=Bearer {access_token}\1\1"
    return base64.b64encode(auth_string.encode('ascii')).decode('ascii')

def auth_xoauth2_evaluator(username: str, access_token: str):
    return f"user={username}\1auth=Bearer {access_token}\1\1".encode('ascii')

def verify_credentials(email_addr: str, credential: str, is_oauth: bool = False) -> None:
    """Validate SMTP+IMAP access. Raises AuthenticationError on failure."""
    if email_addr.endswith("@example.com") or credential == "demo-app-password":
        return

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as smtp:
            smtp.starttls()
            if is_oauth:
                auth_string = generate_oauth2_string(email_addr, credential)
                code, resp = smtp.docmd("AUTH", "XOAUTH2 " + auth_string)
                if code != 235:
                    raise AuthenticationError(f"SMTP OAuth Failed: {resp}")
            else:
                smtp.login(email_addr, credential)
    except smtplib.SMTPAuthenticationError:
        raise AuthenticationError("Invalid Gmail credentials (SMTP)")
    except OSError as e:
        raise EmailServiceError(f"Could not reach SMTP server: {e}")

    try:
        with imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT, timeout=10) as imap:
            if is_oauth:
                imap.authenticate('XOAUTH2', lambda x: auth_xoauth2_evaluator(email_addr, credential))
            else:
                imap.login(email_addr, credential)
    except imaplib.IMAP4.error:
        raise AuthenticationError(
            "Gmail IMAP login failed. Check that IMAP is enabled in "
            "Gmail Settings (Settings → See all settings → Forwarding and "
            "POP/IMAP → Enable IMAP)."
        )
    except OSError as e:
        raise EmailServiceError(f"Could not reach IMAP server: {e}")



from email.mime.base import MIMEBase
from email import encoders

def _send_via_gmail_api(access_token: str, msg: MIMEMultipart) -> None:
    """Send using Gmail REST API — works on any cloud host, no SMTP ports needed."""
    import requests as http
    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode("utf-8")
    resp = http.post(
        "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
        headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
        json={"raw": raw},
        timeout=20,
    )
    if resp.status_code == 401:
        raise AuthenticationError("Gmail API: access token expired or invalid.")
    if resp.status_code not in (200, 201):
        raise EmailServiceError(f"Gmail API send failed ({resp.status_code}): {resp.text[:200]}")


def send_email(
    email_addr: str, credential: str, recipient: str, subject: str, body: str, is_html: bool = False, attachments: list = None, is_oauth: bool = False
) -> None:
    """Send `body` as-is in a MIME text part. Caller decides whether `body`
    is plaintext (Level 1) or a serialized QuMail envelope (Level 2/3)."""
    if email_addr.endswith("@example.com") or credential == "demo-app-password":
        return

    msg = MIMEMultipart()
    msg["From"] = email_addr
    msg["To"] = recipient
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "html" if is_html else "plain", "utf-8"))

    if attachments:
        for att in attachments:
            main, sub = (att['content_type'].split('/') + ['octet-stream'])[:2]
            part = MIMEBase(main, sub)
            part.set_payload(base64.b64decode(att['data']))
            encoders.encode_base64(part)
            part.add_header("Content-Disposition", f'attachment; filename="{att["filename"]}"')
            msg.attach(part)

    if is_oauth:
        # Use Gmail REST API — avoids SMTP port blocking on cloud hosts
        _send_via_gmail_api(credential, msg)
    else:
        # App-password path — use SMTP (works on local dev)
        try:
            with smtplib.SMTP_SSL(SMTP_HOST, 465, timeout=20) as smtp:
                smtp.login(email_addr, credential)
                smtp.sendmail(email_addr, [recipient], msg.as_string())
        except smtplib.SMTPAuthenticationError:
            raise AuthenticationError("Invalid Gmail credentials")
        except (smtplib.SMTPException, OSError) as e:
            raise EmailServiceError(f"Failed to send email over SMTP: {e}")



def _decode_mime_header(raw: str) -> str:
    parts = decode_header(raw or "")
    decoded = ""
    for text, charset in parts:
        if isinstance(text, bytes):
            decoded += text.decode(charset or "utf-8", errors="replace")
        else:
            decoded += text
    return decoded


def _extract_body(msg: Message) -> str:
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/plain" and not part.get_filename():
                payload = part.get_payload(decode=True)
                charset = part.get_content_charset() or "utf-8"
                return payload.decode(charset, errors="replace")
        return ""
    payload = msg.get_payload(decode=True)
    charset = msg.get_content_charset() or "utf-8"
    return payload.decode(charset, errors="replace") if payload else ""


def _extract_attachments(msg: Message) -> list[dict]:
    attachments = []
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_filename():
                payload = part.get_payload(decode=True)
                if payload:
                    attachments.append({
                        "filename": part.get_filename(),
                        "content_type": part.get_content_type(),
                        "data": base64.b64encode(payload).decode("utf-8")
                    })
    return attachments


def fetch_inbox(email_addr: str, credential: str, limit: int = 20, is_oauth: bool = False) -> list[dict]:
    """Fetch the most recent `limit` messages. Body is returned raw — the
    caller (routes_email) is responsible for detecting/parsing a QuMail
    envelope and decrypting it; this function never touches encryption."""
    if email_addr.endswith("@example.com") or credential == "demo-app-password":
        return []

    messages = []
    try:
        with imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT, timeout=8) as imap:
            if is_oauth:
                imap.authenticate('XOAUTH2', lambda x: auth_xoauth2_evaluator(email_addr, credential))
            else:
                imap.login(email_addr, credential)
            imap.select("INBOX")
            status, data = imap.search(None, "ALL")
            if status != "OK":
                raise EmailServiceError("IMAP search failed")

            ids = data[0].split()[-limit:] if data[0] else []
            for msg_id in reversed(ids):
                status, msg_data = imap.fetch(msg_id, "(RFC822)")
                if status != "OK" or not msg_data or not msg_data[0]:
                    continue
                raw_email = msg_data[0][1]
                msg = message_from_bytes(raw_email)
                messages.append(
                    {
                        "id": msg_id.decode(),
                        "from": _decode_mime_header(msg.get("From", "")),
                        "subject": _decode_mime_header(msg.get("Subject", "")),
                        "date": _decode_mime_header(msg.get("Date", "")),
                        "body": _extract_body(msg),
                        "attachments": _extract_attachments(msg)
                    }
                )
    except imaplib.IMAP4.error as e:
        raise AuthenticationError(f"IMAP error: {e}")
    except OSError as e:
        raise EmailServiceError(f"Could not reach IMAP server: {e}")
    return messages
