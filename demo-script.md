# QuMail — Hackathon Demo Script (SIH1523)

A 5–7 minute walkthrough for judges. Total time: **~6 minutes**.

---

## 0. Prerequisites (done before demo starts)

- [ ] Backend running: `uvicorn app.main:app --reload --port 8000` (see README)
- [ ] Frontend running: `npm run dev` → <http://localhost:5173>
- [ ] Browser shows the QuMail login page

---

## 1. Visual QKD Demo — BB84 (1 min)

> *Hook: "Before the app, let me show you the quantum core."*

1. On the login page, click **"Try the Visual QKD (BB84) Demo"**.
2. Click **Run Key Exchange** (default 12 bits) and narrate the 4 steps:
   - **Alice** prepares random bits with random polarization bases.
   - **Photons fly** across the quantum optical channel (blue = rectilinear, purple = diagonal).
   - **Bob** measures in random bases; both reveal bases and **keep matching bits** (sifting).
   - Result panel: **Secure Key Established, 0% error** + the shared key in hex.
3. Toggle **"Add Eavesdropper (Eve)"** and run again.
   - Point at the red **ERR** columns and the verdict: **Eavesdropper Detected — Key Discarded**.
   - Mention: *"In BB84, any interception disturbs the photons — a 25% error rate reveals Eve."*
4. Click **Back to Mailbox**.

---

## 2. Login as Alice (30 sec)

1. Click **Connect Alice** (demo account — no Gmail credentials needed).
2. Show the **QKD Telemetry** card in the sidebar: 100 keys available, key size 1024 B.
   - Click **Manage Key Bank** → show the usage bar and the "Generate 100 QKD Keys" button → Close.

---

## 3. Send a Level 3 (OTP) Email (1.5 min)

1. Click **New Mail**.
2. Recipient: `bob@example.com`
3. Subject: `Quantum Top Secret`
4. Body: `Hey Bob, this message uses a one-time pad. Any eavesdropper gets random noise.`
5. Select **Level 3 — One-Time Pad** and watch the **OTP budget bar** (message ≤ key budget).
6. **Send** → note it lands in **Sent Items**.
7. In the reading pane, click **"Show Hacker's View"**.
   - > *"This is exactly what travels on the wire — ciphertext only. No key, no message."*
8. Show the green **"Authenticity verified on One-Time Pad decryption"** footer.
9. Logout.

---

## 4. Receive & Decrypt as Bob (1 min)

1. Click **Connect Bob**.
2. Open the message from Alice.
   - Shows **Level 3 — One-Time Pad (Perfect Secrecy)** banner with `key_id`.
   - Body renders as **plaintext**, status **verified**.
3. Logout.

---

## 5. Prove Key One-Time-Use + Tamper Detection (1 min)

1. Login as Alice again, click **Manage Key Bank**.
   - Show the **Consumed** counter went up — keys are single-use.
2. (Optional, if time) Send an oversized Level 3 message (e.g., > 1024 characters):
   - App shows the error: `Message is N bytes; key budget is 1024 bytes. Shorten the message.`

---

## 6. Wrap Up & Q&A Points (30 sec)

Summarize:

- **3 security levels** — plain, quantum-seeded AES-256-GCM, one-time pad.
- **Simulated QKD Key Manager** — paired Alice/Bob banks, one-time keys, explicit key IDs.
- **Safe key lifecycle** — consume only on success, release on failure, never reuse.
- **Hacker's View / tamper detection** — honest transparency on what's on the wire.
- **Real Gmail** — works with any Gmail account + app password via SMTP/IMAP.

### Anticipated judge questions

| Question | Answer |
|----------|--------|
| Is this real quantum? | No — QKD is **simulated** (paired key banks). The crypto is real: AES-256-GCM and a true one-time pad. |
| How do real QKD keys sync? | Alice/Bob Key Managers exchange keys over a quantum channel; our `key_manager.py` interface is ETSI-QKD-014-shaped so a real KM can be swapped in. |
| OTP limits? | Key must be ≥ message length; our default bank is 100 × 1024 bytes, keys are single-use. |
| Why not just PGP? | Post-quantum threat: RSA/ECC break under Shor's algorithm; QKD gives information-theoretic secrecy. |
| Where do credentials live? | Only in a short-lived in-memory server session; never persisted. |

---

## Fallback

If the network/demo accounts fail: use the **Visual BB84 Demo** (works offline) and
show the architecture diagram at `docs/architecture-diagram.md`.
