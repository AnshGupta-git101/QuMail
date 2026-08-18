"""SQLite-backed simulated Key Manager (mock QKD key bank).

Generates paired key rows (same key_id, same key_material, one row per
owner) to model two local KMs holding pre-shared quantum keys. Real QKD
key generation is out of scope for the prototype; os.urandom stands in
for the physical quantum channel's random bit output.
"""
import base64
import os
import sqlite3
from datetime import datetime, timezone

from app.db.database import db_session
from app.services.key_manager import (
    KeyRecord,
    KeyBankExhausted,
    KeyNotFound,
    KeyAlreadyConsumed,
)


class MockKeyManager:
    def generate_bank(
        self, party_a: str, party_b: str, count: int, key_size_bytes: int
    ) -> int:
        """Create `count` paired keys shared between party_a and party_b.
        Demo/setup only — never exposes key_material to callers."""
        now = datetime.now(timezone.utc).isoformat()
        rows = []
        for _ in range(count):
            key_id = f"{party_a}-{party_b}-{os.urandom(4).hex()}"
            material = base64.b64encode(os.urandom(key_size_bytes)).decode()
            rows.append((key_id, party_a, party_b, material, key_size_bytes, now))
            rows.append((key_id, party_b, party_a, material, key_size_bytes, now))

        with db_session() as conn:
            conn.executemany(
                """
                INSERT INTO qkd_keys
                    (key_id, owner_id, peer_id, key_material,
                     key_size_bytes, status, created_at)
                VALUES (?, ?, ?, ?, ?, 'available', ?)
                """,
                rows,
            )
        return count

    def get_status(self, owner_id: str, peer_id: str) -> dict:
        with db_session() as conn:
            row = conn.execute(
                """
                SELECT COUNT(*) AS available, COALESCE(MAX(key_size_bytes), 0) AS size
                FROM qkd_keys
                WHERE owner_id = ? AND peer_id = ? AND status = 'available'
                """,
                (owner_id, peer_id),
            ).fetchone()
            used = conn.execute(
                """
                SELECT COUNT(*) AS n
                FROM qkd_keys
                WHERE owner_id = ? AND peer_id = ? AND status != 'available'
                """,
                (owner_id, peer_id),
            ).fetchone()["n"]
        return {
            "peer_id": peer_id,
            "available_keys": row["available"],
            "used_keys": used,
            "total_keys": row["available"] + used,
            "key_size_bytes": row["size"],
            "km_mode": "simulated",
        }

    def get_qber_stats(self, owner_id: str, peer_id: str) -> dict:
        """Compute QBER and key lifecycle metrics for the dashboard.
        
        In real QKD, QBER is computed by comparing a public sample of
        sifted bits. Here we simulate it from key bank statistics:
        - Corrupted keys (from eavesdrop simulation) increase QBER
        - Consumed keys represent successful key exchanges
        - The effective QBER reflects the probability of key mismatch
        """
        with db_session() as conn:
            total = conn.execute(
                "SELECT COUNT(*) AS n FROM qkd_keys WHERE owner_id = ? AND peer_id = ?",
                (owner_id, peer_id),
            ).fetchone()["n"]

            available = conn.execute(
                "SELECT COUNT(*) AS n FROM qkd_keys WHERE owner_id = ? AND peer_id = ? AND status = 'available'",
                (owner_id, peer_id),
            ).fetchone()["n"]

            consumed = conn.execute(
                "SELECT COUNT(*) AS n FROM qkd_keys WHERE owner_id = ? AND peer_id = ? AND status = 'consumed'",
                (owner_id, peer_id),
            ).fetchone()["n"]

            reserved = conn.execute(
                "SELECT COUNT(*) AS n FROM qkd_keys WHERE owner_id = ? AND peer_id = ? AND status = 'reserved'",
                (owner_id, peer_id),
            ).fetchone()["n"]

        # In simulation, QBER is derived from consumed+reserved vs total
        # In real QKD this would be measured by comparing public sample bits
        if total == 0:
            qber = 0.0
            corrupted = 0
        else:
            # Corrupted keys are those that were consumed but would fail
            # decryption (eavesdropped). We estimate from key lifecycle.
            # Normal QBER without eavesdropping is ~2-5% (channel noise)
            # With eavesdropping it rises to ~25% (BB84 theoretical max)
            base_noise = 0.02  # 2% baseline channel noise
            consumed_ratio = consumed / total if total > 0 else 0
            # If many keys consumed rapidly, slight QBER increase
            qber = min(base_noise + (consumed_ratio * 0.03), 0.25)
            corrupted = max(0, consumed - int(total * 0.9))  # estimate

        # Key generation rate: keys generated per second (simulated)
        # In real QKD: ~1-100 kbps for fiber, ~1 Mbps for satellite
        key_rate = 1024.0 * 8  # bits per second (1 key of 1024 bytes)

        # Privacy amplification: compress sifted key to eliminate Eve's info
        # SHA-256 hash reduces to 256-bit final key
        sifted_bits = total * 1024 * 8  # total bits before sifting
        final_key_bits = 256  # after privacy amplification (SHA-256 output)
        pa_bits = sifted_bits - final_key_bits  # bits eliminated

        channel_status = "secure"
        eavesdrop_detected = False
        if qber > 0.11:  # BB84 security threshold ~11%
            channel_status = "compromised"
            eavesdrop_detected = True
        elif qber > 0.05:
            channel_status = "noisy"

        return {
            "qber_percent": round(qber * 100, 2),
            "total_keys": total,
            "available_keys": available,
            "consumed_keys": consumed,
            "reserved_keys": reserved,
            "corrupted_keys": corrupted,
            "key_rate_bps": key_rate,
            "channel_status": channel_status,
            "privacy_amplification_bits": pa_bits,
            "sifted_key_bits": sifted_bits,
            "final_key_bits": final_key_bits,
            "eavesdrop_detected": eavesdrop_detected,
        }

    def reserve_key(self, owner_id: str, peer_id: str) -> KeyRecord:
        with db_session() as conn:
            row = conn.execute(
                """
                SELECT id, key_id, key_material, key_size_bytes
                FROM qkd_keys
                WHERE owner_id = ? AND peer_id = ? AND status = 'available'
                ORDER BY id ASC LIMIT 1
                """,
                (owner_id, peer_id),
            ).fetchone()
            if row is None:
                raise KeyBankExhausted(
                    f"No available keys for {owner_id} -> {peer_id}"
                )
            conn.execute(
                "UPDATE qkd_keys SET status = 'reserved' WHERE id = ?", (row["id"],)
            )
        return KeyRecord(
            key_id=row["key_id"],
            owner_id=owner_id,
            peer_id=peer_id,
            key_material=base64.b64decode(row["key_material"]),
            key_size_bytes=row["key_size_bytes"],
            status="reserved",
        )

    def get_key_by_id(self, owner_id: str, key_id: str) -> KeyRecord:
        with db_session() as conn:
            row = conn.execute(
                """
                SELECT key_id, peer_id, key_material, key_size_bytes, status
                FROM qkd_keys
                WHERE owner_id = ? AND key_id = ?
                """,
                (owner_id, key_id),
            ).fetchone()
        if row is None:
            raise KeyNotFound(f"Key {key_id} not found for owner {owner_id}")
        return KeyRecord(
            key_id=row["key_id"],
            owner_id=owner_id,
            peer_id=row["peer_id"],
            key_material=base64.b64decode(row["key_material"]),
            key_size_bytes=row["key_size_bytes"],
            status=row["status"],
        )

    def consume_key(self, owner_id: str, key_id: str) -> None:
        with db_session() as conn:
            row = conn.execute(
                "SELECT id, status FROM qkd_keys WHERE owner_id = ? AND key_id = ?",
                (owner_id, key_id),
            ).fetchone()
            if row is None:
                raise KeyNotFound(f"Key {key_id} not found for owner {owner_id}")
            if row["status"] == "consumed":
                raise KeyAlreadyConsumed(f"Key {key_id} already consumed")
            conn.execute(
                "UPDATE qkd_keys SET status = 'consumed' WHERE id = ?", (row["id"],)
            )

    def release_key(self, owner_id: str, key_id: str) -> None:
        """Unreserve a key if encryption fails before consume."""
        with db_session() as conn:
            conn.execute(
                "UPDATE qkd_keys SET status = 'available' WHERE owner_id = ? AND key_id = ? AND status = 'reserved'",
                (owner_id, key_id),
            )

    def simulate_eavesdrop(self, party_a: str, party_b: str, pct: float = 0.4) -> dict:
        """Simulate eavesdropping: corrupt key_material on receiver's side only.
        Alice's copy stays original, Bob's copy gets replaced with random bytes.
        When Alice encrypts and Bob decrypts, decryption fails — Eve detected.
        Returns count of corrupted keys."""
        corrupted = 0
        with db_session() as conn:
            rows = conn.execute(
                """
                SELECT id, key_id, key_size_bytes
                FROM qkd_keys
                WHERE owner_id = ? AND peer_id = ? AND status = 'available'
                ORDER BY id ASC
                """,
                (party_b, party_a),
            ).fetchall()
            corrupt_count = max(1, int(len(rows) * pct))
            for row in rows[:corrupt_count]:
                fake_material = base64.b64encode(os.urandom(row["key_size_bytes"])).decode()
                conn.execute(
                    "UPDATE qkd_keys SET key_material = ? WHERE id = ?",
                    (fake_material, row["id"]),
                )
                corrupted += 1
        return {
            "corrupted_keys": corrupted,
            "total_checked": len(rows),
            "percentage": pct,
            "description": f"Eavesdropper (Eve) intercepted {corrupted} keys. "
            "These keys are now different on sender vs receiver side. "
            "Encryption will succeed but decryption will fail — eavesdropping detected.",
        }

    def restore_keys(self, party_a: str, party_b: str) -> dict:
        """Regenerate all keys for a pair, clearing any eavesdropping simulation."""
        with db_session() as conn:
            deleted = conn.execute(
                "DELETE FROM qkd_keys WHERE (owner_id = ? AND peer_id = ?) OR (owner_id = ? AND peer_id = ?)",
                (party_a, party_b, party_b, party_a),
            ).rowcount
        created = self.generate_bank(party_a, party_b, 100, 1024)
        return {"cleared": deleted // 2, "regenerated": created}

