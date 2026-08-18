from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional


class Attachment(BaseModel):
    filename: str
    content_type: str
    data: str  # Base64 string


class SendEmailRequest(BaseModel):
    session_token: str
    recipient: str
    subject: str
    body: str
    security_level: int = Field(default=1, ge=1, le=3)
    is_html: bool = False
    attachments: Optional[List[Attachment]] = None


class SendEmailResponse(BaseModel):
    success: bool
    message: str
    security_level: int = 1
    key_id: str | None = None
    raw_body: str | None = None


class InboxItem(BaseModel):
    id: str
    from_: str = Field(alias="from")
    subject: str
    date: str
    preview: str
    body: str
    raw_ciphertext: str | None
    security_level: int
    key_id: str | None
    decryption_status: str
    attachments: Optional[List[Attachment]] = None

    model_config = ConfigDict(populate_by_name=True)



class InboxResponse(BaseModel):
    emails: list[InboxItem]


class CryptoCompareRequest(BaseModel):
    plaintext: str
    sender: str = "alice@example.com"
    recipient: str = "bob@example.com"


class LevelTiming(BaseModel):
    encrypt_ms: float
    decrypt_ms: float | None = None
    ciphertext_preview: str
    algorithm: str
    key_size_bits: int = 0
    description: str


class CryptoCompareResponse(BaseModel):
    plaintext: str
    l1: LevelTiming
    l2: LevelTiming
    l3: LevelTiming
    total_ms: float
