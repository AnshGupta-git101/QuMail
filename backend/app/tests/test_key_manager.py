"""Tests for MockKeyManager. Uses a temp SQLite file per test run so this
never touches a real qumail.db."""
import os
import tempfile

import pytest

os.environ["DATABASE_PATH"] = tempfile.mktemp(suffix=".db")

from app.db.database import init_db, db_session  # noqa: E402
from app.services.key_manager import (  # noqa: E402
    KeyBankExhausted,
    KeyNotFound,
    KeyAlreadyConsumed,
)
from app.services.mock_key_manager import MockKeyManager  # noqa: E402

ALICE = "alice@example.com"
BOB = "bob@example.com"


@pytest.fixture(autouse=True)
def fresh_db():
    init_db()
    with db_session() as conn:
        conn.execute("DELETE FROM qkd_keys")
    yield



@pytest.fixture
def km():
    return MockKeyManager()


def test_bank_initializes_with_expected_count_and_size(km):
    created = km.generate_bank(ALICE, BOB, count=100, key_size_bytes=1024)
    assert created == 100
    status = km.get_status(ALICE, BOB)
    assert status["available_keys"] == 100
    assert status["key_size_bytes"] == 1024
    assert status["km_mode"] == "simulated"


def test_alice_and_bob_share_same_key_id_and_material(km):
    km.generate_bank(ALICE, BOB, count=1, key_size_bytes=1024)
    alice_key = km.reserve_key(ALICE, BOB)
    bob_key = km.get_key_by_id(BOB, alice_key.key_id)
    assert bob_key.key_id == alice_key.key_id
    assert bob_key.key_material == alice_key.key_material


def test_status_count_decreases_on_reserve(km):
    km.generate_bank(ALICE, BOB, count=5, key_size_bytes=1024)
    km.reserve_key(ALICE, BOB)
    status = km.get_status(ALICE, BOB)
    assert status["available_keys"] == 4


def test_status_tracks_used_and_total_keys(km):
    km.generate_bank(ALICE, BOB, count=5, key_size_bytes=1024)
    status = km.get_status(ALICE, BOB)
    assert status["total_keys"] == 5
    assert status["used_keys"] == 0

    key = km.reserve_key(ALICE, BOB)
    status = km.get_status(ALICE, BOB)
    assert status["available_keys"] == 4
    assert status["used_keys"] == 1

    km.consume_key(ALICE, key.key_id)
    status = km.get_status(ALICE, BOB)
    assert status["available_keys"] == 4
    assert status["used_keys"] == 1


def test_reserve_on_empty_bank_raises(km):
    with pytest.raises(KeyBankExhausted):
        km.reserve_key(ALICE, BOB)


def test_missing_key_id_raises_not_found(km):
    with pytest.raises(KeyNotFound):
        km.get_key_by_id(ALICE, "nonexistent-key-id")


def test_consumed_otp_key_cannot_be_reused(km):
    km.generate_bank(ALICE, BOB, count=1, key_size_bytes=1024)
    key = km.reserve_key(ALICE, BOB)
    km.consume_key(ALICE, key.key_id)
    with pytest.raises(KeyAlreadyConsumed):
        km.consume_key(ALICE, key.key_id)


def test_consume_missing_key_raises_not_found(km):
    with pytest.raises(KeyNotFound):
        km.consume_key(ALICE, "nonexistent-key-id")
