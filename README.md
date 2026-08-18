# QuMail — Quantum Secure Email Client (SIH1523)

Outlook-inspired email client that encrypts content at the **application layer**
using keys from a **simulated Quantum Key Distribution (QKD) Key Manager**,
while sending/receiving over standard Gmail **SMTP/IMAP**.

Built for Smart India Hackathon 2026, Problem **SIH1523**.

---

## Features

- ✅ **3 security levels** per email:
  - **Level 1** — Standard email (SMTP/TLS, no application encryption)
  - **Level 2** — Quantum-aided **AES-256-GCM** (QKD key → HKDF-SHA256 seed)
  - **Level 3** — **One-Time Pad (XOR)** with a single-use QKD key — perfect secrecy
- ✅ **Simulated BB84 QKD Key Manager** — paired Alice/Bob key banks, one-time keys,
  explicit `key_id` tracking, key-telemetry (available / consumed / total).
- ✅ **Secure key lifecycle** — keys are *reserved → sent → consumed*, and
  **released** if the send fails; consumed keys are never reused.
- ✅ **Hacker's View** — see the real ciphertext envelope the wire actually carries.
- ✅ **Tamper detection** — AES-GCM authentication tag failures surface as
  "Decryption Failed — message tampered with".
- ✅ **QKD telemetry modal** — key-bank usage bar + generate 100 demo keys.
- ✅ **Visual BB84 demo page** — animated photon exchange with an optional
  eavesdropper ("Eve") that introduces a detectable 25% error rate.
- ✅ **Demo accounts** — instant Alice/Bob flow, no real Gmail needed.
- ✅ Modern responsive UI (React + Tailwind), FastAPI backend, SQLite storage,
  auto-generated Swagger docs.

## Security Level Model

| Level | Encryption | Key Source | Perfect secrecy | Notes |
|-------|-----------|-----------|:---:|-------|
| 1 | Plaintext | — | ✗ | Standard SMTP/TLS |
| 2 | AES-256-GCM | QKD key → HKDF-SHA256 | ✗ | Authenticated encryption, 12B nonce + 16B tag |
| 3 | Byte-wise XOR (OTP) | single-use QKD key | ✓ | Message must be ≤ key size (default 1024 B) |

Raw QKD key material is **never** exposed over the API — only `key_id` metadata.
Level 2/3 keys are **one-time-use**: consumed on successful send / read.

## Architecture

See [`docs/architecture-diagram.md`](docs/architecture-diagram.md) for the full
Mermaid diagrams (high-level flow + Level-3 send sequence).

```
Browser (React) ──REST──▶ FastAPI ──▶ services ──▶ SQLite (QKD keys)
                    │                    │
                    │                    └─ SMTP / IMAP (Gmail)
                    └─ QKDDemo (client-side BB84 visual simulation)
```

## Demo Accounts

The backend bypasses real SMTP/IMAP for `@example.com` accounts (or when the
app password is `demo-app-password`) and routes mail into an in-memory inbox.

| Account | App Password | Role |
|---------|--------------|------|
| `alice@example.com` | `demo-app-password` | Sender (Key Bank auto-seeded) |
| `bob@example.com`   | `demo-app-password` | Receiver (Key Bank auto-seeded) |

**10-second demo:** login as Alice → Compose → pick Level 3 → send → logout →
login as Bob → open the message → it decrypts to plaintext with `verified` status.

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows  |  source .venv/bin/activate (mac/Linux)
pip install -r requirements.txt
copy .env.example .env          # optional; defaults are demo-safe
uvicorn app.main:app --reload --port 8000
```

- API: <http://localhost:8000>
- Swagger UI: <http://localhost:8000/docs>
- Health check: <http://localhost:8000/api/health>

### Real Gmail (optional)

Set `SMTP_USER`, `SMTP_PASSWORD`, `IMAP_USER`, `IMAP_PASSWORD` in `.env` and use a
Gmail **App Password** (Google Account → Security → App passwords). Credentials
are never stored — they live in a short-lived server session only.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

- App: <http://localhost:5173>

## Running Tests

```bash
cd backend
.venv\Scripts\python.exe -m pytest app\tests -q
```

Expected: **31 tests passing** (encryption round-trips, key-manager lifecycle,
email send/release-on-failure routes).

## API Endpoints (summary)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/connect` | Authenticate (Gmail or demo account) |
| POST | `/api/auth/logout` | Invalidate session |
| GET  | `/api/emails/inbox?session_token=&limit=` | Fetch + decrypt inbox |
| POST | `/api/emails/send` | Send at a security level (1/2/3) |
| GET  | `/api/km/status?owner_id=&peer_id=` | Key-bank telemetry |
| POST | `/api/km/demo/generate-bank` | Seed demo key bank |
| GET  | `/api/health` | Health check |

## Project Structure

```
qumail/
├── backend/app/        # FastAPI: api/, core/, db/, schemas/, services/, tests/
├── frontend/src/       # React: api/client.js, components/, App.jsx
├── docs/               # PRD, Architecture, Design, Rules, Phases, Memory, diagram
├── presentation/       # slides.md + offline deck.html
├── demo-script.md      # hackathon walkthrough
├── render.yaml         # optional backend deploy (Render)
└── README.md
```

## Docs

- [`docs/PRD.md`](docs/PRD.md) — requirements & scope
- [`docs/Architecture.md`](docs/Architecture.md) — technical design
- [`docs/Design.md`](docs/Design.md) — UI design system
- [`docs/architecture-diagram.md`](docs/architecture-diagram.md) — diagrams (Mermaid)
- [`docs/Phases.md`](docs/Phases.md) — development plan (Phases 1–8 complete)
- [`docs/QuMail_Complete_Project_Context.md`](docs/QuMail_Complete_Project_Context.md) — authoritative consolidated context
- [`docs/qa-prep.md`](docs/qa-prep.md) — judge Q&A prep
- [`docs/demo-video-script.md`](docs/demo-video-script.md) — backup video shot list
- [`docs/test-checklist.md`](docs/test-checklist.md) — test matrix & device checklist
- [`docs/deployment.md`](docs/deployment.md) — Vercel/Render deploy guide
- [`demo-script.md`](demo-script.md) — live demo walkthrough
- [`presentation/slides.md`](presentation/slides.md) + [`presentation/deck.html`](presentation/deck.html) — SIH presentation deck

## Status

**Phase 8 complete** — presentation, Q&A prep, deployment configs, demo-video script,
and full Windows verification (31 tests + build + e2e) all done.
See [`docs/Phases.md`](docs/Phases.md) for the roadmap.
