"""Abstract Key Manager interface.

Any concrete KM (mock SQLite one now, real ETSI GS QKD 014 client later)
implements this Protocol. Callers (encryption_service, routes_km) depend
only on this interface, never on mock_key_manager directly, so swapping
in a real KM later is a one-file change.
"""
from dataclasses import dataclass
from typing import Protocol


class KeyManagerError(Exception):
    """Base class for all Key Manager errors."""


class KeyBankExhausted(KeyManagerError):
    """No available (unreserved) keys left for this owner/peer pair."""


class KeyNotFound(KeyManagerError):
    """Requested key_id does not exist for this owner."""


class KeyAlreadyConsumed(KeyManagerError):
    """Key was already consumed and cannot be reused (OTP one-time-use rule)."""


@dataclass(frozen=True)
class KeyRecord:
    key_id: str
    owner_id: str
    peer_id: str
    key_material: bytes
    key_size_bytes: int
    status: str


class KeyManager(Protocol):
    def get_status(self, owner_id: str, peer_id: str) -> dict:
        """Return {available_keys, key_size_bytes, km_mode} for this pair."""
        ...

    def reserve_key(self, owner_id: str, peer_id: str) -> KeyRecord:
        """Sender-side: reserve the next available key for this peer.
        Raises KeyBankExhausted if none left."""
        ...

    def get_key_by_id(self, owner_id: str, key_id: str) -> KeyRecord:
        """Receiver-side: fetch the exact key by key_id (never 'next unused').
        Raises KeyNotFound if missing."""
        ...

    def consume_key(self, owner_id: str, key_id: str) -> None:
        """Mark a key as consumed (irreversible, one-time-use enforcement).
        Raises KeyAlreadyConsumed if already consumed."""
        ...

    def release_key(self, owner_id: str, key_id: str) -> None:
        """Release a reserved key back to available status if encryption fails."""
        ...

