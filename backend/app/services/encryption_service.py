"""Encryption service: Level 1/2/3 + versioned JSON envelope.

Level 2: HKDF-SHA256(qkd_key, salt, info=sender|receiver|purpose) -> 32-byte
AES key -> AES-256-GCM with a fresh 12-byte nonce per message. Never hash
the QKD key directly (no domain separation) — see Memory.md conflict log.

Level 3: byte-wise OTP XOR. plaintext_bytes MUST be <= key bytes. No
authentication (documented limitation, not a bug).
"""
import base64
import json
import os
from datetime import datetime, timezone

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag

QUMAIL_VERSION = "1.0"


class EncryptionError(Exception):
    pass


class PlaintextTooLarge(EncryptionError):
    """OTP plaintext exceeds available key bytes."""


class DecryptionError(EncryptionError):
    """Tampered ciphertext, wrong key, or malformed envelope."""


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _b64(data: bytes) -> str:
    return base64.b64encode(data).decode()


def _unb64(data: str) -> bytes:
    return base64.b64decode(data)


def _derive_aes_key(qkd_key: bytes, salt: bytes, sender: str, receiver: str) -> bytes:
    """HKDF-SHA256: treats QKD bits as input key material, not a password."""
    info = f"qumail|{sender}|{receiver}|level2-aes".encode()
    return HKDF(
        algorithm=hashes.SHA256(), length=32, salt=salt, info=info
    ).derive(qkd_key)


# ---------------------------------------------------------------- Level 1

def encrypt_level1(body: str) -> str:
    """No QuMail envelope. Body goes over SMTP/TLS as-is."""
    return body


def decrypt_level1(body: str) -> str:
    return body


# ---------------------------------------------------------------- Level 2

def encrypt_level2(
    plaintext: str, qkd_key: bytes, key_id: str, sender: str, receiver: str
) -> dict:
    salt = os.urandom(16)
    nonce = os.urandom(12)
    aes_key = _derive_aes_key(qkd_key, salt, sender, receiver)
    ciphertext = AESGCM(aes_key).encrypt(nonce, plaintext.encode("utf-8"), None)
    return {
        "qumail_version": QUMAIL_VERSION,
        "security_level": 2,
        "algorithm": "AES-256-GCM",
        "key_id": key_id,
        "sender_qkd_id": sender,
        "receiver_qkd_id": receiver,
        "nonce_b64": _b64(nonce),
        "salt_b64": _b64(salt),
        "ciphertext_b64": _b64(ciphertext),
        "created_at": _now(),
    }


def decrypt_level2(envelope: dict, qkd_key: bytes) -> str:
    try:
        salt = _unb64(envelope["salt_b64"])
        nonce = _unb64(envelope["nonce_b64"])
        ciphertext = _unb64(envelope["ciphertext_b64"])
        aes_key = _derive_aes_key(
            qkd_key, salt, envelope["sender_qkd_id"], envelope["receiver_qkd_id"]
        )
        plaintext = AESGCM(aes_key).decrypt(nonce, ciphertext, None)
        return plaintext.decode("utf-8")
    except InvalidTag:
        raise DecryptionError("Authentication failed: ciphertext or nonce tampered")
    except (KeyError, ValueError) as e:
        raise DecryptionError(f"Malformed Level 2 envelope: {e}")


# ---------------------------------------------------------------- Level 3

def encrypt_level3(
    plaintext: str, qkd_key: bytes, key_id: str, sender: str, receiver: str
) -> dict:
    plaintext_bytes = plaintext.encode("utf-8")
    if len(plaintext_bytes) > len(qkd_key):
        raise PlaintextTooLarge(
            f"Message is {len(plaintext_bytes)} bytes; "
            f"key budget is {len(qkd_key)} bytes. Shorten the message."
        )
    ciphertext = bytes(p ^ k for p, k in zip(plaintext_bytes, qkd_key))
    return {
        "qumail_version": QUMAIL_VERSION,
        "security_level": 3,
        "algorithm": "OTP-XOR",
        "key_id": key_id,
        "sender_qkd_id": sender,
        "receiver_qkd_id": receiver,
        "ciphertext_b64": _b64(ciphertext),
        "created_at": _now(),
    }


def decrypt_level3(envelope: dict, qkd_key: bytes) -> str:
    try:
        ciphertext = _unb64(envelope["ciphertext_b64"])
        if len(ciphertext) > len(qkd_key):
            raise DecryptionError("Ciphertext longer than available key bytes")
        plaintext_bytes = bytes(c ^ k for c, k in zip(ciphertext, qkd_key))
        return plaintext_bytes.decode("utf-8")
    except (KeyError, ValueError, UnicodeDecodeError) as e:
        raise DecryptionError(f"Malformed Level 3 envelope or wrong key: {e}")


# ---------------------------------------------------------------- Envelope

def serialize_envelope(envelope: dict) -> str:
    return json.dumps(envelope)


def parse_envelope(raw: str) -> dict:
    try:
        envelope = json.loads(raw)
    except json.JSONDecodeError:
        raise DecryptionError("Envelope is not valid JSON")
    if envelope.get("qumail_version") != QUMAIL_VERSION:
        raise DecryptionError(
            f"Unsupported envelope version: {envelope.get('qumail_version')!r}"
        )
    if envelope.get("algorithm") not in ("AES-256-GCM", "OTP-XOR"):
        raise DecryptionError(f"Unsupported algorithm: {envelope.get('algorithm')!r}")
    return envelope


def decrypt_envelope(envelope: dict, qkd_key: bytes) -> str:
    """Dispatch to the correct decrypt function by envelope algorithm."""
    algorithm = envelope.get("algorithm")
    if algorithm == "AES-256-GCM":
        return decrypt_level2(envelope, qkd_key)
    if algorithm == "OTP-XOR":
        return decrypt_level3(envelope, qkd_key)
    raise DecryptionError(f"Unsupported algorithm: {algorithm!r}")
