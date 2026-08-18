import time
from fastapi import APIRouter, HTTPException

from app.core.logging import get_logger
from app.schemas.email import CryptoCompareRequest, CryptoCompareResponse, LevelTiming
from app.services.mock_key_manager import MockKeyManager
from app.services.encryption_service import (
    encrypt_level1, decrypt_level1,
    encrypt_level2, decrypt_level2,
    encrypt_level3, decrypt_level3,
    serialize_envelope, parse_envelope,
)
from app.services.key_manager import KeyBankExhausted

router = APIRouter(prefix="/api/crypto", tags=["crypto"])
logger = get_logger(__name__)
km = MockKeyManager()


@router.post("/compare", response_model=CryptoCompareResponse)
async def compare_levels(payload: CryptoCompareRequest) -> CryptoCompareResponse:
    plaintext = payload.plaintext
    sender = payload.sender
    recipient = payload.recipient

    if not plaintext.strip():
        raise HTTPException(status_code=400, detail="Plaintext cannot be empty")

    # ── Level 1: Plain SMTP/TLS (no QuMail encryption) ──
    t0 = time.perf_counter()
    l1_ciphertext = encrypt_level1(plaintext)
    t1 = time.perf_counter()
    l1_encrypt_ms = round((t1 - t0) * 1000, 2)
    t2 = time.perf_counter()
    l1_decrypted = decrypt_level1(l1_ciphertext)
    t3 = time.perf_counter()
    l1_decrypt_ms = round((t3 - t2) * 1000, 2)

    # ── Level 2: AES-256-GCM with HKDF-derived key ──
    try:
        key_record = km.reserve_key(sender, recipient)
    except KeyBankExhausted:
        raise HTTPException(
            status_code=409,
            detail="No available QKD keys. Generate a key bank first.",
        )

    t4 = time.perf_counter()
    l2_envelope = encrypt_level2(plaintext, key_record.key_material, key_record.key_id, sender, recipient)
    t5 = time.perf_counter()
    l2_encrypt_ms = round((t5 - t4) * 1000, 2)

    l2_serialized = serialize_envelope(l2_envelope)
    l2_ciphertext_preview = l2_serialized[:200] + "..." if len(l2_serialized) > 200 else l2_serialized

    t6 = time.perf_counter()
    l2_decrypted = decrypt_level2(l2_envelope, key_record.key_material)
    t7 = time.perf_counter()
    l2_decrypt_ms = round((t7 - t6) * 1000, 2)

    km.consume_key(sender, key_record.key_id)

    # ── Level 3: OTP XOR ──
    try:
        key_record_l3 = km.reserve_key(sender, recipient)
    except KeyBankExhausted:
        raise HTTPException(
            status_code=409,
            detail="No available QKD keys for L3 comparison.",
        )

    t8 = time.perf_counter()
    l3_envelope = encrypt_level3(plaintext, key_record_l3.key_material, key_record_l3.key_id, sender, recipient)
    t9 = time.perf_counter()
    l3_encrypt_ms = round((t9 - t8) * 1000, 2)

    l3_serialized = serialize_envelope(l3_envelope)
    l3_ciphertext_preview = l3_serialized[:200] + "..." if len(l3_serialized) > 200 else l3_serialized

    t10 = time.perf_counter()
    l3_decrypted = decrypt_level3(l3_envelope, key_record_l3.key_material)
    t11 = time.perf_counter()
    l3_decrypt_ms = round((t11 - t10) * 1000, 2)

    km.consume_key(sender, key_record_l3.key_id)

    # ── Verify correctness ──
    if l1_decrypted != plaintext:
        raise HTTPException(status_code=500, detail="L1 roundtrip verification failed")
    if l2_decrypted != plaintext:
        raise HTTPException(status_code=500, detail="L2 roundtrip verification failed")
    if l3_decrypted != plaintext:
        raise HTTPException(status_code=500, detail="L3 roundtrip verification failed")

    return CryptoCompareResponse(
        plaintext=plaintext,
        l1=LevelTiming(
            encrypt_ms=l1_encrypt_ms,
            decrypt_ms=l1_decrypt_ms,
            ciphertext_preview=l1_ciphertext[:200],
            algorithm="SMTP/TLS (Plain)",
            key_size_bits=0,
            description="No QuMail encryption. Body travels in plaintext over TLS transport.",
        ),
        l2=LevelTiming(
            encrypt_ms=l2_encrypt_ms,
            decrypt_ms=l2_decrypt_ms,
            ciphertext_preview=l2_ciphertext_preview,
            algorithm="AES-256-GCM",
            key_size_bits=key_record.key_size_bytes * 8,
            description="QKD key → HKDF-SHA256 → 256-bit AES key. Authenticated encryption with tamper detection.",
        ),
        l3=LevelTiming(
            encrypt_ms=l3_encrypt_ms,
            decrypt_ms=l3_decrypt_ms,
            ciphertext_preview=l3_ciphertext_preview,
            algorithm="OTP-XOR",
            key_size_bits=key_record_l3.key_size_bytes * 8,
            description="Byte-wise XOR with one-time QKD key. Perfect secrecy — key is never reused.",
        ),
        total_ms=round(l1_encrypt_ms + l1_decrypt_ms + l2_encrypt_ms + l2_decrypt_ms + l3_encrypt_ms + l3_decrypt_ms, 2),
    )
