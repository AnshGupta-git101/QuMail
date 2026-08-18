"""SQLite connection helper. Raw sqlite3, no ORM (per approved stack)."""
import sqlite3
from contextlib import contextmanager
from app.core.config import get_settings

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(get_settings().database_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn



@contextmanager
def db_session():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Create tables if they don't exist."""
    with db_session() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS _schema_version (
                version INTEGER PRIMARY KEY
            )
            """
        )
        conn.execute("INSERT OR IGNORE INTO _schema_version (version) VALUES (1)")

        # Simulated QKD key bank. A physical QKD link produces one shared secret
        # known to both endpoints; we model that here as two rows per key_id
        # (one per owner) holding identical key_material, so each side's KM
        # can be queried independently by its own owner_id — mirroring how a
        # real ETSI-style KM pair would work, without a real quantum channel.
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS qkd_keys (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                key_id        TEXT    NOT NULL,
                owner_id      TEXT    NOT NULL,
                peer_id       TEXT    NOT NULL,
                key_material  TEXT    NOT NULL,   -- base64-encoded bytes
                key_size_bytes INTEGER NOT NULL,
                status        TEXT    NOT NULL DEFAULT 'available',
                                       -- available | reserved | consumed
                created_at    TEXT    NOT NULL,
                UNIQUE(key_id, owner_id)
            )
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_qkd_keys_owner_peer_status "
            "ON qkd_keys (owner_id, peer_id, status)"
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_qkd_keys_key_id "
            "ON qkd_keys (key_id, owner_id)"
        )
