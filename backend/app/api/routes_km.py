from fastapi import APIRouter, HTTPException

from app.core.logging import get_logger
from app.schemas.key_manager import (
    KMStatusResponse,
    GenerateBankRequest,
    GenerateBankResponse,
    QBERResponse,
)
from app.services.mock_key_manager import MockKeyManager
from pydantic import BaseModel

router = APIRouter(prefix="/api/km", tags=["key-manager"])
logger = get_logger(__name__)
km = MockKeyManager()


@router.get("/status", response_model=KMStatusResponse)
async def km_status(owner_id: str, peer_id: str) -> KMStatusResponse:
    return KMStatusResponse(**km.get_status(owner_id, peer_id))


@router.get("/qber", response_model=QBERResponse)
async def qber_status(owner_id: str = "alice@example.com", peer_id: str = "bob@example.com") -> QBERResponse:
    """Return QBER (Quantum Bit Error Rate) and key lifecycle metrics.
    
    In a real QKD system, QBER is measured by comparing a random subset
    of sifted bits over a public channel. In our simulation, QBER is
    derived from the ratio of consumed/reserved keys (which represent
    bits that were 'measured' and could have errors) vs total keys.
    """
    stats = km.get_qber_stats(owner_id, peer_id)
    return QBERResponse(**stats)


@router.post("/demo/generate-bank", response_model=GenerateBankResponse)
async def generate_bank(payload: GenerateBankRequest) -> GenerateBankResponse:
    """Hackathon setup/demo endpoint only. Never returns raw key material."""
    try:
        created = km.generate_bank(
            payload.owner_id, payload.peer_id, payload.count, payload.key_size_bytes
        )
    except Exception as e:
        logger.error("generate_bank failed: %s", e)
        raise HTTPException(status_code=500, detail="Failed to generate key bank")
    return GenerateBankResponse(
        created=created, owner_id=payload.owner_id, peer_id=payload.peer_id
    )


class EavesdropRequest(BaseModel):
    party_a: str = "alice@example.com"
    party_b: str = "bob@example.com"
    percentage: float = 0.4


@router.post("/demo/simulate-eavesdrop")
async def simulate_eavesdrop(payload: EavesdropRequest) -> dict:
    """Corrupt receiver-side keys to simulate eavesdropping.
    Encryption will succeed but decryption will fail — Eve detected."""
    try:
        result = km.simulate_eavesdrop(payload.party_a, payload.party_b, payload.percentage)
    except Exception as e:
        logger.error("simulate_eavesdrop failed: %s", e)
        raise HTTPException(status_code=500, detail=str(e))
    return {"success": True, **result}


@router.post("/demo/restore-keys")
async def restore_keys(payload: EavesdropRequest) -> dict:
    """Clear eavesdropped keys and regenerate fresh ones."""
    try:
        result = km.restore_keys(payload.party_a, payload.party_b)
    except Exception as e:
        logger.error("restore_keys failed: %s", e)
        raise HTTPException(status_code=500, detail=str(e))
    return {"success": True, **result}
