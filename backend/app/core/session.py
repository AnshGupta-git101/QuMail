"""In-memory session store for dev-mode Gmail credentials.

Per DOCX (supersedes Phases.md's localStorage suggestion): credentials
live only in backend process memory, keyed by an opaque session token
returned to the frontend. Lost on restart — acceptable for a hackathon
demo, and safer than any persistent/browser-side storage.
"""
import secrets
from dataclasses import dataclass


@dataclass
class Session:
    email: str
    app_password: str
    access_token: str | None = None
    refresh_token: str | None = None

_sessions: dict[str, Session] = {}

def create_session(email: str, app_password: str, access_token: str = None, refresh_token: str = None) -> str:
    token = secrets.token_urlsafe(32)
    _sessions[token] = Session(email=email, app_password=app_password, access_token=access_token, refresh_token=refresh_token)
    return token


def get_session(token: str) -> Session | None:
    return _sessions.get(token)


def delete_session(token: str) -> None:
    _sessions.pop(token, None)
