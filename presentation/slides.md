# QuMail — Quantum Secure Email Client
## SIH1523 Presentation Deck

Paste each slide below into Google Slides / PowerPoint. Speaker notes are in
`> NOTE:` blocks (put them in the "Notes" section of each slide).

---

## Slide 1 — Title

**QUMAIL**
Quantum-Secure Email for the Post-Quantum Era

Smart India Hackathon 2026 · Problem **SIH1523**
Team [Team Name] · [College Name]

> NOTE: "Good morning, judges. Today we present QuMail — an email client that puts quantum
> cryptography to work today, protecting your messages against tomorrow's quantum computers."

---

## Slide 2 — The Problem

**Traditional email encryption is about to break**

- RSA / ECC / PGP rely on math that quantum computers can break (Shor's algorithm)
- TLS only protects emails *in transit* — not stored mail
- Even "secure" emails can be read once quantum computers scale
- Email is still the #1 attack surface for enterprise and government

> NOTE: "The clock is ticking on RSA and ECC. A future quantum computer can factor RSA-2048 in
> hours. Your emails sent today can be recorded today and decrypted later — 'harvest now,
> decrypt later'. PGP does not fix this."

---

## Slide 3 — Our Solution

**QuMail = QKD + Familiar Email**

- Apply **Quantum Key Distribution (QKD)** keys at the application layer
- Reuses existing **Gmail SMTP/IMAP** — no new infrastructure
- **3 security levels**, from standard to information-theoretically secure
- Simulated QKD Key Manager (ETSI QKD 014-style) — ready for real hardware

> NOTE: "We don't replace email. We make it quantum-safe. The user keeps Gmail; the keys come
> from a Quantum Key Manager, exactly like production QKD networks."

---

## Slide 4 — Three Security Levels

| Level | Name | Crypto | Verdict |
|-------|------|--------|---------|
| **L1** | Standard | Plaintext + SMTP TLS | Convenient |
| **L2** | Quantum AES | QKD key → HKDF → **AES-256-GCM** | Quantum-resistant |
| **L3** | One-Time Pad | QKD key **XOR** message | **Perfect secrecy** |

- Level 3 is immune to *any* computer — past, present, or quantum
- Keys are **single-use**: consumed on send/read, never reused

> NOTE: "Level 2 uses a quantum-derived key to seed AES-256-GCM — fast and quantum-resistant.
> Level 3 is a true one-time pad: information-theoretically secure. Ciphertext alone reveals
> nothing, ever."

---

## Slide 5 — Architecture

Frontend (React) → REST → FastAPI → services → SQLite Key Banks

- **React + Vite + Tailwind** — Outlook-style 3-pane UI
- **FastAPI** — auth, email (SMTP/IMAP), encryption, Key Manager API
- **SQLite** — paired Alice/Bob key banks (simulated QKD)
- **Envelope format** — ciphertext + nonce + key_id travel inside the email

[See docs/architecture-diagram.md for full diagrams]

> NOTE: "Keys live in a Key Manager, not in the email. The wire only carries an encrypted
> envelope tagged with a key ID. The actual key is destroyed after one use."

---

## Slide 6 — Secure Key Lifecycle

1. **Reserve** — KM checks out a key for this message
2. **Encrypt** — AES-GCM or OTP at the chosen level
3. **Send** — SMTP delivers the envelope
4. **Consume** — key marked used *only on success*
5. **Release** — failed send returns the key to the bank

Security properties:
- No raw key material ever leaves the backend
- Tampered ciphertext fails authentication (detected, not just rejected)
- Explicit `key_id` tracking end-to-end

> NOTE: "This lifecycle is the core of our implementation. Keys are consumed only after a
> successful send and released on failure — we test this. If someone tampers with the message,
> the AES-GCM tag fails and we surface a clear error."

---

## Slide 7 — The QKD Demo (BB84)

Live: *"Try the Visual QKD Demo"* button

- Alice encodes random bits as photon polarizations
- Photons travel the optical channel to Bob
- Bob measures in random bases → both keep matching bits (sifting)
- Toggle **Eve**: eavesdropping introduces a ~25% error rate → **key discarded**

> NOTE: "This is the heart of QKD — the no-cloning theorem. Eve cannot copy a photon; she must
> disturb it, and we detect her. Show this live in the app — it's one click."

---

## Slide 8 — Demo Walkthrough (Live)

1. Connect **Alice** (demo account)
2. Compose → **Level 3 One-Time Pad** → Send
3. Inspect the **Hacker's View** (real ciphertext on the wire)
4. Connect **Bob** → message decrypts → **verified**
5. Show **QKD telemetry**: key consumed, never reused

> NOTE: "Run the live app. This takes under a minute and shows the whole loop:
> encrypt → transmit → decrypt → verify, plus the key-bank telemetry."

---

## Slide 9 — Impact & Future

**Today (built)**
- Working end-to-end quantum-secure email on Gmail
- 31 automated backend tests · visual QKD demo · full docs

**Next**
- Swap simulated KM for **real QKD hardware / ETSI KM** (ISRO, Toshiba links)
- Attachments, OAuth2, multi-provider
- Organization-wide key management & audit logs

> NOTE: "The interface is deliberately ETSI-QKD-014-shaped, so production Key Managers plug in
> without changing the rest of the app. This is deployable for enterprises and government."

---

## Slide 10 — Thank You

**QuMail** — quantum-secure email today

Questions?

> NOTE: "Thank you. We welcome questions on the QKD simulation, the one-time pad,
> or how we'd integrate real quantum hardware."
