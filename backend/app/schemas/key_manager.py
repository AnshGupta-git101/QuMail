from pydantic import BaseModel, Field


class KMStatusResponse(BaseModel):
    peer_id: str
    available_keys: int
    used_keys: int = 0
    total_keys: int = 0
    key_size_bytes: int
    km_mode: str


class GenerateBankRequest(BaseModel):
    owner_id: str = Field(..., description="e.g. alice@example.com")
    peer_id: str = Field(..., description="e.g. bob@example.com")
    count: int = Field(default=100, gt=0, le=10_000)
    key_size_bytes: int = Field(default=1024, gt=0, le=1_048_576)


class GenerateBankResponse(BaseModel):
    created: int
    owner_id: str
    peer_id: str


class QBERResponse(BaseModel):
    qber_percent: float
    total_keys: int
    available_keys: int
    consumed_keys: int
    reserved_keys: int
    corrupted_keys: int
    key_rate_bps: float
    channel_status: str
    privacy_amplification_bits: int
    sifted_key_bits: int
    final_key_bits: int
    eavesdrop_detected: bool
