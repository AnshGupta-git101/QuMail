# QuMail — Q&A Preparation (Judges)

Comprehensive answers for the SIH1523 evaluation. Grouped by theme. Keep answers
**under 45 seconds** each — one crisp point first, then detail if pressed.

---

## 1. Simulation vs. Real QKD

**Q: Is the quantum part real?**
> A: The QKD is **simulated** (paired Alice/Bob key banks), but the cryptography is
> **real**: AES-256-GCM and a genuine one-time pad (XOR with a single-use random key).
> We simulate the *trusted key exchange* so the app is fully demonstrable offline.

**Q: Why not use real QKD hardware?**
> A: SIH is a prototype contest. Real QKD needs optical fiber/attenuated lasers (ISRO's
> 100 km link, Toshiba's city networks). Our Key Manager is behind an interface
> (`key_manager.py`) modeled on the **ETSI QKD 014** REST spec, so hardware swaps in
> without touching the email or encryption code.

**Q: What would change with a real KM?**
> A: Three lines: the demo "generate-bank" call becomes "key distribution request" to a
> real KM, paired keys arrive over the quantum channel, and key telemetry comes from its
> status endpoint. The envelope format, encryption, and UI stay identical.

---

## 2. Key Synchronization & Lifecycle

**Q: How do Alice and Bob get the same key?**
> A: In simulation, one `generate-bank` call seeds a **paired** row set — identical key
> material and key IDs on both sides. In production, QKD hardware distributes the same
> secret to both Key Managers; only metadata (key ID) is ever shared on a public channel.

**Q: What stops key reuse?**
> A: Keys are **single-use**. A key is *reserved → consumed* only after a successful
> send/read, and *released* back to the bank if the send fails. The `used_keys` counter
> in telemetry proves consumption; our tests assert the exact reserve/consume/release
> sequence.

**Q: What if a key is missing on the receiver?**
> A: The envelope carries the `key_id`. If Bob's bank has no matching key, the app shows
> "Matching QKD Key not found in your local Key Manager bank" — the email is never
> silently shown as plaintext.

**Q: What happens when the key bank is empty?**
> A: Sending Level 2/3 returns a clear 409: "No available QKD keys … generate a key bank
> first." The UI exposes a **Manage Key Bank** button and shows a usage bar, so the user
> knows exactly why.

---

## 3. One-Time Pad (Level 3)

**Q: Isn't OTP impractical?**
> A: It has a real constraint: **key length ≥ message length**, so it's for short,
> high-value messages (credentials, secrets, approvals). Our default bank is
> **100 keys × 1024 bytes**, and the compose UI enforces the budget with a live bar.

**Q: OTP XOR is simple — why is that a *good* thing?**
> A: Simplicity is the point: one-time pad security does not rely on unproven math. The
> ciphertext alone is information-theoretically unbreakable — even an adversary with
> unlimited quantum computing power gains nothing.

**Q: How is the key derived / padded?**
> A: XOR is byte-wise; if the message is shorter than the key, we use only the required
> prefix of the key (still single-use, never reused). No padding, no mode — plain XOR of
> plaintext bytes with key bytes.

---

## 4. Level 2 (AES-256-GCM)

**Q: Why AES if you have OTP?**
> A: AES-256-GCM is fast and practical for large messages. A QKD key (1024 bytes) feeds
> **HKDF-SHA256** to derive a 32-byte AES key + random 12-byte nonce. GCM adds
> authentication: tampering fails the tag and the app reports "Decryption Failed —
> message has been tampered with."

**Q: Is AES-256 quantum-resistant?**
> A: Against Grover's algorithm, AES-256 offers a still-strong ~128-bit effective
> security level, and the key material itself comes from QKD — so the weakest link is
> gone. (OTP removes the question entirely.)

**Q: Do you ever expose raw keys?**
> A: Never. Only `key_id` metadata appears in responses; raw key bytes stay inside the
> backend Key Manager and are consumed in memory.

---

## 5. Threat Model & Trust

**Q: What can an attacker still do?**
> A: This is app-layer encryption — a MITM on SMTP/TLS, or a compromised Gmail server,
> sees only ciphertext envelopes for Levels 2/3. Remaining exposure is metadata
> (subject? no — we do not encrypt headers, only the body) and endpoint compromise,
> which is out of scope for any client-side scheme.

**Q: What about the Key Manager itself?**
> A: The trusted-third-party assumption is the same as production QKD networks: the KM is
> tamper-resistant hardware/software. In the simulated demo it is a local SQLite bank.

**Q: Do you store credentials?**
> A: No. Gmail app passwords live only in a short-lived in-memory server session, are
> never written to disk, and the session is invalidated on logout (`POST /api/auth/logout`).

---

## 6. Engineering & Testing

**Q: How do you know it works?**
> A: **31 automated backend tests** (encryption round-trips, key lifecycle, route-level
> send/release-on-failure) plus a verified end-to-end HTTP flow: Alice → L3 send →
> Bob → decrypt → `verified`, oversized-OTP rejection, key exhaustion, and logout
> invalidation.

**Q: Why SQLite, not PostgreSQL?**
> A: Zero-config for the demo, file-backed, adequate for paired key banks. The storage
> layer is isolated in `db/database.py`; swapping in Postgres for production is a
> contained change.

**Q: Why Python + React?**
> A: FastAPI gives us typed Pydantic contracts and auto-Swagger; React + Tailwind gave us
> a polished Outlook-style UI in a 5-day sprint. Both are mainstream, hiring-friendly,
> and fast to iterate on.

---

## 7. Deployment & Scaling

**Q: Can this run in production?**
> A: Yes with two swaps: a real KM (ETSI QKD 014) and a stateful session store (Redis).
> Demo/deploy configs are ready for **Vercel** (static frontend) and **Render** (FastAPI +
> a persistent SQLite disk) — see `docs/deployment.md`.

**Q: What about multi-user scale?**
> A: Key banks are keyed by `(owner_id, peer_id)` pairs, so the model already supports
> per-user banks. Adding users is a data-migration step, not a redesign.

---

## 8. Bonus — SIH Relevance

**Q: Why does this matter for India?**
> A: India has an active QKD program (ISRO, DRDO, NM-ICPS). Secure quantum email is a
> stated need for government, defense, and enterprise. QuMail is a working, pluggable
> proof-of-concept that can ride on top of India's quantum communication build-out.

**Q: What did you learn / what's the differentiator?**
> A: We learned that the **key lifecycle is the hard part** — building KM and encryption
> *before* the UI (per our own docs) is what kept sender/receiver keys in sync. The
> differentiator is a real OTP implementation, honest Hacker's View, and an interactive
> BB84 demo judges can run in two clicks.
