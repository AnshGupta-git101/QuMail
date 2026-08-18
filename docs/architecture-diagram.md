# QuMail — System Architecture Diagram

**Document Version**: 1.0 · **Last Updated**: 2026-08-16

## High-Level View

```mermaid
flowchart TB
    subgraph USER["User / Judge"]
        BROWSER["Browser (Chrome/Edge)"]
    end

    subgraph FRONTEND["Frontend — React 18 + Vite + Tailwind (port 5173)"]
        LOGIN["LoginPage.jsx<br/>Gmail app-password + demo accounts"]
        DASH["Mail App (App.jsx)<br/>Header · Sidebar · EmailList · EmailDetail"]
        COMPOSE["ComposeModal.jsx<br/>Security Level selector 1 / 2 / 3"]
        TELEMETRY["QKDTelemetryModal.jsx<br/>Key-bank usage bar"]
        DEMO["QKDDemo.jsx<br/>Visual BB84 simulation"]
        API["api/client.js<br/>axios REST calls"]
    end

    subgraph BACKEND["Backend — FastAPI + Uvicorn (port 8000)"]
        ROUTES["API Routes<br/>routes_auth · routes_email · routes_km · routes_health"]
        AUTH["Auth service<br/>sessions (in-memory) + verify_credentials"]
        EMAILSVC["Email service<br/>SMTP send · IMAP fetch · MIME parse"]
        ENCRYPT["Encryption service<br/>L1 plain · L2 AES-256-GCM/HKDF · L3 OTP-XOR"]
        KMIFACE["Key Manager interface<br/>key_manager.py (abstract)"]
        KM["Mock Key Manager<br/>SQLite simulated QKD (ETSI-style)"]
    end

    subgraph STORE["Storage"]
        SQLITE[("SQLite DB<br/>quantum_keys · user_sessions")]
        INBOX[("Demo inbox buffer<br/>(_DEMO_INBOXES in-memory)")]
    end

    subgraph EXTERNAL["External Email (optional, real Gmail)"]
        SMTP[SMTP smtp.gmail.com]
        IMAP[IMAP imap.gmail.com]
    end

    BROWSER -->|HTTP / JSON| LOGIN
    BROWSER -->|HTTP / JSON| DASH
    LOGIN -->|onConnect| API
    DASH --> API
    COMPOSE -->|send| API
    TELEMETRY -->|key status / generate bank| API
    DEMO -->|standalone, no backend| BROWSER
    API -->|REST| ROUTES
    ROUTES --> AUTH
    ROUTES --> EMAILSVC
    ROUTES --> ENCRYPT
    ROUTES --> KMIFACE
    ENCRYPT --> KMIFACE
    KMIFACE --> KM
    KM --> SQLITE
    AUTH --> SQLITE
    EMAILSVC --> SMTP
    EMAILSVC --> IMAP
    EMAILSVC --> INBOX
```

## Request Flow — Sending a Level 3 (OTP) Email

```mermaid
sequenceDiagram
    participant U as Browser (Alice)
    participant F as FastAPI /send
    participant KM as Mock Key Manager
    participant EN as Encryption Service
    participant SM as SMTP (demo inbox)

    U->>F: POST /api/emails/send {security_level: 3}
    F->>KM: reserve_key(owner=alice, peer=bob)
    KM-->>F: key_id + 1024-byte key material (never returned raw)
    F->>EN: encrypt_otp(body, key)
    EN-->>F: {ciphertext, nonce, algo:"OTP-XOR"}
    F->>SM: deliver MIME envelope (base64 payload + key_id)
    SM-->>F: ok
    F->>KM: consume_key(key_id)   # only after successful send
    F-->>U: 200 {key_id, raw_body: envelope}
    Note over U: Failed send -> release_key(key_id) instead
```

## Security Level Model

| Level | Encryption | Key Source | Perfect secrecy | Ciphertext size |
|-------|-----------|-----------|-----------------|-----------------|
| 1     | Plaintext (standard SMTP/TLS) | — | — | message |
| 2     | AES-256-GCM | QKD key → HKDF-SHA256 | No | message + 12B nonce + 16B tag |
| 3     | Byte-wise XOR OTP | single-use QKD key | Yes | message (key ≥ message) |

- Level 2/3 keys are **one-time use**: consumed on successful send / read and never reused.
- Raw key material is **never** exposed over the API — only `key_id` metadata.
- Real Gmail accounts use an **App Password**; credentials live only in a short-lived server session.

## Directory Layout

```
qumail/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, lifespan init_db
│   │   ├── api/                       # routes_auth, routes_email, routes_km, routes_health
│   │   ├── core/                      # config, logging, session
│   │   ├── db/                        # database.py (SQLite helpers)
│   │   ├── schemas/                   # Pydantic request/response models
│   │   ├── services/                  # email_service, encryption_service,
│   │   │                              # key_manager (interface), mock_key_manager
│   │   └── tests/                     # pytest: encryption, key manager, email routes
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── api/client.js              # axios REST client
│       ├── components/                # LoginPage, Header, Sidebar, EmailList,
│       │                              # EmailDetail, ComposeModal, QKDTelemetryModal,
│       │                              # QKDDemo
│       └── App.jsx                    # view state: 'mail' | 'qkd'
├── docs/                              # PRD, Architecture, Design, Rules, Phases, Memory
├── demo-script.md                     # judge walkthrough (see Phase 7)
└── README.md
```

## Production Migration Path

1. Replace `mock_key_manager` with an **ETSI QKD 014** REST Key Manager client (`key_manager.py` interface already abstracts this).
2. Point the encryption service at real QKD hardware (ISRO / Toshiba links) via the KM.
3. Add real key sync over the public channel; keep the envelope format backward-compatible.
4. Swap Gmail app-password auth for OAuth2 / OIDC.
