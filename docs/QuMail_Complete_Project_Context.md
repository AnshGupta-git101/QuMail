**QuMail --- Complete Project Context**

*SIH1523: Quantum Secure Email Client Application \| Consolidated
context for Claude / AI coding assistants*

**Created: 15 August 2026 \| Current project status: Planning complete;
Phase 1 not started**

# How Claude Should Use This Document

This is the single source of truth for the QuMail hackathon project.
Read the executive summary, architecture, requirements, rules, design
system, development phases, and current-memory sections before
generating or changing code. Do not change the approved architecture or
introduce unapproved libraries without asking first.

-   Current stack is React + Vite + Tailwind CSS on the frontend and
    Python + FastAPI on the backend.

-   The project is a hackathon prototype intended to be completed in
    4--5 days.

-   QKD is simulated; no real quantum hardware is available.

-   Use this document instead of asking the user to repeat the prior
    conversation.

-   Update the project memory section after meaningful milestones.

# Original Problem Statement

Problem ID: SIH1523 --- Quantum Secure Email Client Application

Domain: Space Technology \| Category: Software

## Problem Summary

Email communication is central to business and personal interaction.
Conventional encryption mechanisms face threats such as eavesdropping,
man-in-the-middle attacks, data breaches, and post-quantum cryptographic
risks. The goal is to develop an Outlook-like email client, named
QuMail, that integrates Quantum Key Distribution (QKD) service with
standard email protocols while remaining compatible with common email
providers such as Gmail and Yahoo Mail.

## Expected System Interfaces

-   A Key Manager (KM), accessed through APIs, to retrieve
    quantum-distributed symmetric keys.

-   Email servers through standard protocols such as SMTP and IMAP.

-   A GUI/web UI for user inputs, composing messages, selecting security
    levels, and reading email.

## Use Case

Two users with access to quantum keys through their local Key Managers
exchange email and attachments across untrusted networks and existing
email providers. Both Key Managers are assumed to have pre-generated
matching symmetric quantum keys. The starting key bank may contain 100
keys, each 1 KB in size.

## Mandatory Security Levels

1.  Level 1 --- No quantum security: normal email transmission.

2.  Level 2 --- Quantum-aided AES: use a QKD-derived key as input
    material for AES encryption.

3.  Level 3 --- Quantum Secure: use a One-Time Pad (OTP) with a quantum
    key.

4.  Optional extra encryption methods may be offered, but they are not
    required for MVP.

## Challenge and Proposed Direction

The core challenge is integrating QKD-derived keys with existing email
infrastructure without replacing Gmail/Yahoo/SMTP/IMAP. The preferred
solution introduces encryption at the application layer: QuMail encrypts
content before it reaches SMTP and decrypts it after IMAP retrieval. The
preferred OS is Windows. Participants may make reasonable assumptions
beyond the baseline feature list.

# User Background and Constraints

-   User prefers a React web application with a Python backend.

-   User knows Python, HTML, CSS, JavaScript, React, basic SQL, basic
    Django, and some ML/DL fundamentals.

-   User has used pandas, NumPy, matplotlib, seaborn, and basic
    machine-learning algorithms.

-   User has introductory quantum understanding from videos and wants a
    practical hackathon implementation.

-   User has 4--5 days and will use AI-assisted/vibe coding tools such
    as Claude, Gemini Pro, Lovable, Antigravity IDE, Cursor, and YouTube
    explanations.

-   User found a GitHub quantum-email repository but considers its
    backend too complex; it should be used only as reference, not copied
    blindly.

-   A research-paper URL was shared but was not accessible during
    research. Do not depend on it as the only source of truth.

## Important Prototype Assumptions

-   This is a simulation and demonstration, not a production QKD system.

-   Real QKD requires a quantum channel and hardware; the app will
    simulate QKD key generation and a KM API.

-   For the demo, sender and receiver key banks must contain matching
    keys. Key identifiers are essential.

-   Gmail support is sufficient for the MVP. Gmail App Passwords may be
    used for a short demo; OAuth2 is a future enhancement.

-   Do not claim the web app itself performs actual physical QKD.
    Accurately say it integrates with a simulated KM/QKD service
    designed to be replaceable by a real ETSI-compatible KM later.

# Recommended Product Scope

## What to Build

QuMail is a modern, Outlook-inspired quantum-secure email client web
application. It connects to Gmail using SMTP for sending and IMAP for
receiving. It encrypts content at the application layer using a key
acquired from a simulated Key Manager, and includes visible QKD/key-bank
telemetry for a strong hackathon demonstration.

## Primary Users

-   Hackathon judges evaluating QKD integration, security design,
    modularity, and user experience.

-   Alice, a sender who composes and sends protected email.

-   Bob, a receiver who retrieves and decrypts protected email.

-   A future administrator who manages users, Key Managers, key banks,
    and audit logs.

## MVP Features

-   Gmail login/connection validation.

-   Inbox listing and a readable email-detail view.

-   Compose-and-send screen/modal.

-   Security-level selection: Level 1, Level 2, Level 3.

-   Simulated Key Manager with a bank of 100 keys of 1 KB each.

-   Key status/remaining key count display.

-   Level 1: normal email body.

-   Level 2: AES-256-GCM encrypted message body, using a QKD-derived key
    via HKDF.

-   Level 3: OTP XOR encryption for messages/attachments only when
    unique key material is available and is at least as long as
    plaintext.

-   Metadata envelope in the email body with version, mode, key ID,
    nonce/IV where applicable, and ciphertext.

-   Decryption based on envelope metadata and key ID; never fetch an
    arbitrary "next key" while reading a message.

-   Basic errors, loading indicators, responsive design, and clear
    demo-oriented visual feedback.

-   FastAPI Swagger docs for backend demonstration.

## Future Features

-   Encrypted attachments with size/key-budget checks.

-   Real ETSI GS QKD 014 Key Manager integration.

-   OAuth2 Gmail authentication and encrypted credential/session
    storage.

-   Multiple providers: Yahoo, Outlook, custom IMAP/SMTP.

-   Multi-user key banks, contact mapping, and recipient-QKD identity
    mapping.

-   Key rotation, audit log, and KM health dashboard.

-   Folders, drafts, trash, star, search, threading, notifications, dark
    mode.

-   Post-quantum cryptography or PGP fallback for recipients who are not
    QKD-enabled.

-   Real quantum hardware/QKD network integration.

# Correct Security Design for the Prototype

The earlier discussion proposed simple OTP/AES examples. This section
supersedes any insecure shortcuts. The implementation must be
demonstrably correct for a hackathon, even if it is not
production-ready.

## Level 1 --- Standard

Send the readable body through normal SMTP/TLS. No QuMail encryption
envelope is required. Clearly label this mode as "No Quantum Security."

## Level 2 --- Quantum-Aided AES

-   Retrieve an unused or reserved QKD key by key ID from the Key
    Manager.

-   Treat the QKD bit-string as cryptographic input key material, not as
    a password or random seed.

-   Derive a 32-byte AES key using HKDF-SHA256 with a unique
    salt/context that includes sender, receiver, and message purpose.

-   Encrypt using AES-256-GCM, which provides confidentiality and
    integrity/authentication.

-   Generate a fresh 12-byte nonce for every AES-GCM encryption; never
    reuse a nonce with the same AES key.

-   Email envelope must include algorithm name, key_id, salt/nonce
    encoding, ciphertext encoding, protocol version, and optional
    sender/recipient QKD identities.

-   Receiver retrieves the matching key by key_id and decrypts/verifies
    AES-GCM before displaying plaintext.

## Level 3 --- One-Time Pad

-   OTP has perfect secrecy only if the key is truly random, secret,
    used once, and at least as long as the plaintext.

-   For a 1 KB (1024-byte) key, the maximum encrypted plaintext is 1024
    bytes before encoding overhead. A typical email body can exceed
    that, so enforce a key-budget check.

-   Use bytes, not Unicode-character bit formatting. Convert plaintext
    to UTF-8 bytes; XOR byte-by-byte with key bytes.

-   A key must never be reused, including for retries. Each OTP
    message/attachment needs a unique key ID.

-   OTP does not authenticate the message. State clearly in the UI/docs
    that the simulation provides confidentiality demonstration; an
    authenticated wrapper or separate integrity mechanism is a future
    improvement.

-   For the MVP, reject/guide the user if the message is too long rather
    than silently truncating or reusing key data.

## Key Lifecycle

5.  Sender asks KM for a key reserved for the intended receiver/QKD
    peer.

6.  KM returns a key record with key_id, key material, size, status, and
    peer identity.

7.  Sender creates an encryption envelope containing key_id and
    algorithm metadata.

8.  Sender marks the key as consumed for OTP immediately after
    encryption; AES policy can also use one key per email for demo
    simplicity.

9.  Receiver parses the envelope and asks its KM for the corresponding
    key_id.

10. Receiver decrypts and verifies, then marks the received key as
    consumed/acknowledged if required.

11. Never use "get first unused key" during receiving because sender and
    receiver could become out of sync.

## Key Manager API Direction

A simulated REST Key Manager should resemble ETSI GS QKD 014 concepts.
The prototype may expose simplified endpoints, but it should retain the
concepts of status, encryption-key retrieval, decryption-key retrieval,
explicit key IDs, peer/SAE IDs, and key state. Real ETSI-oriented
systems use interfaces such as status and encryption/decryption key
delivery endpoints.

# Approved Architecture

## High-Level Components

> React Frontend (Vite)\
> ├─ Login / connection UI\
> ├─ Dashboard and QKD status widgets\
> ├─ Inbox / Email detail\
> ├─ Compose email and security selector\
> └─ Axios API client\
> │ REST/JSON\
> ▼\
> FastAPI Backend\
> ├─ API routers and Pydantic schemas\
> ├─ Auth/session adapter (development only)\
> ├─ Email service: SMTP / IMAP / MIME parsing\
> ├─ Encryption service: Level 1 / AES-GCM / OTP\
> ├─ Key Manager client abstraction\
> ├─ Simulated KM / QKD key bank\
> └─ SQLite database\
> │ SMTP/IMAP over TLS\
> ▼\
> Gmail / compatible email provider\
> \
> Future replacement point: Simulated KM → external ETSI-compatible real
> KM

## Send Workflow

12. User logs in or enters app-password-based development credentials.

13. User opens Compose and chooses a recipient, subject, body, optional
    attachment, and security level.

14. React submits a request to the FastAPI send endpoint.

15. Backend validates input, recipient, security mode, and OTP/AES key
    requirements.

16. For Level 2 or 3, backend calls the Key Manager abstraction and
    receives a key record with explicit key_id.

17. Encryption service constructs a versioned QuMail JSON envelope.

18. Email service places the envelope in a MIME text part and sends it
    via Gmail SMTP/TLS.

19. Backend returns a sanitized success response: message ID, mode, key
    ID, and status; never return raw key material to the browser.

## Receive Workflow

20. User refreshes inbox.

21. React calls a backend endpoint; passwords should not be sent in
    query parameters.

22. Backend uses IMAP SSL to fetch a limited set of messages and parses
    MIME safely.

23. If the message contains a QuMail envelope, backend reads its
    version, mode, and key_id.

24. Backend gets the exact matching decryption key from KM by key_id.

25. Encryption service decrypts/verifies and returns safe display data.

26. React renders sender, subject, time, mode badge, and decrypted or
    error state.

## Important Architecture Boundaries

-   The frontend must never receive raw quantum key material.

-   The frontend should never perform encryption for this prototype;
    encryption happens on the backend to protect key material.

-   Email provider credentials must not be stored in localStorage except
    possibly temporarily for an explicitly limited local demo. Prefer an
    in-memory server-side session; document this constraint.

-   SMTP/IMAP code must be isolated in email_service.py; QKD/KM code
    must be isolated in key_manager.py; encryption code must be isolated
    in encryption_service.py.

-   The simulated KM must be replaceable through an interface/protocol,
    enabling future real ETSI QKD KM integration.

# Folder and File Structure

> qumail/\
> ├── docs/\
> │ ├── PRD.md\
> │ ├── Architecture.md\
> │ ├── Rules.md\
> │ ├── Phases.md\
> │ ├── Design.md\
> │ └── Memory.md\
> │\
> ├── backend/\
> │ ├── app/\
> │ │ ├── main.py \# FastAPI app, middleware, router registration\
> │ │ ├── core/\
> │ │ │ ├── config.py \# Environment-based settings\
> │ │ │ └── logging.py \# Logger configuration\
> │ │ ├── api/\
> │ │ │ ├── routes_auth.py\
> │ │ │ ├── routes_email.py\
> │ │ │ ├── routes_km.py\
> │ │ │ └── routes_health.py\
> │ │ ├── schemas/\
> │ │ │ ├── auth.py\
> │ │ │ ├── email.py\
> │ │ │ └── key_manager.py\
> │ │ ├── services/\
> │ │ │ ├── email_service.py \# SMTP, IMAP, MIME parsing\
> │ │ │ ├── encryption_service.py# AES-GCM, OTP, envelope format\
> │ │ │ ├── key_manager.py \# Abstract KM client/interface\
> │ │ │ ├── mock_key_manager.py \# SQLite simulated KM implementation\
> │ │ │ └── qkd_simulation.py \# Optional BB84 visual/simulation
> utility\
> │ │ ├── db/\
> │ │ │ ├── database.py\
> │ │ │ └── models.py\
> │ │ └── tests/\
> │ │ ├── test_encryption.py\
> │ │ └── test_key_manager.py\
> │ ├── requirements.txt\
> │ ├── .env.example\
> │ └── README.md\
> │\
> ├── frontend/\
> │ ├── src/\
> │ │ ├── api/client.js\
> │ │ ├── components/\
> │ │ │ ├── ui/\
> │ │ │ ├── Sidebar.jsx\
> │ │ │ ├── EmailList.jsx\
> │ │ │ ├── EmailDetail.jsx\
> │ │ │ ├── ComposeModal.jsx\
> │ │ │ ├── SecurityLevelSelector.jsx\
> │ │ │ └── QKDStatusCard.jsx\
> │ │ ├── pages/\
> │ │ │ ├── LoginPage.jsx\
> │ │ │ ├── DashboardPage.jsx\
> │ │ │ └── QKDDemoPage.jsx\
> │ │ ├── hooks/\
> │ │ ├── context/\
> │ │ ├── App.jsx\
> │ │ ├── main.jsx\
> │ │ └── index.css\
> │ ├── package.json\
> │ └── vite.config.js\
> │\
> ├── README.md\
> ├── .gitignore\
> └── demo-script.md

## Tech Stack

-   Frontend: React 18+, Vite, Tailwind CSS, React Router, Axios, Lucide
    React. React Hook Form is optional but approved.

-   Backend: Python 3.10+, FastAPI, Uvicorn, Pydantic, python-dotenv,
    cryptography, SQLite (stdlib sqlite3 or SQLAlchemy if needed).

-   Email: Python smtplib, imaplib, email/MIME standard library.

-   QKD: a lightweight simulated KM/key-bank is mandatory. Qiskit is
    optional, not required for the core MVP. Do not add Qiskit if it
    slows setup or creates dependency problems.

-   Testing: pytest for backend unit tests; manual testing is mandatory.
    Playwright/Cypress are future/optional.

-   Development: VS Code/Cursor/Antigravity IDE, Claude/Gemini, Lovable
    primarily for frontend UI, Git/GitHub.

# API Contract --- MVP Proposal

Use JSON request/response bodies and Pydantic models. Exact endpoint
names may vary slightly, but preserve responsibilities and security
boundaries.

## Health

> GET /api/health\
> Response: { \"status\": \"ok\", \"service\": \"qumail-api\" }

## Connection/Login

> POST /api/auth/connect\
> Request: { \"email\": \"user@gmail.com\", \"app_password\": \"\...\"
> }\
> Response: { \"success\": true, \"account\": \"user@gmail.com\" }\
> Notes: Validate SMTP/IMAP access. Do not persist plaintext credentials
> in SQLite. Prefer an in-memory dev session/token.

## Key Manager Status

> GET /api/km/status?peer_id=bob@example.com\
> Response: {\
> \"peer_id\": \"bob@example.com\",\
> \"available_keys\": 100,\
> \"key_size_bytes\": 1024,\
> \"km_mode\": \"simulated\"\
> }

## Send Email

> POST /api/emails/send\
> Request: {\
> \"recipient\": \"bob@example.com\",\
> \"subject\": \"Project update\",\
> \"body\": \"Hello Bob\",\
> \"security_level\": 1 \| 2 \| 3,\
> \"attachment_ids\": \[\]\
> }\
> Response: {\
> \"success\": true,\
> \"provider_message_id\": \"\...\",\
> \"security_level\": 3,\
> \"key_id\": \"qkd-key-\...\",\
> \"message\": \"Email sent\"\
> }

## Inbox and Detail

> GET /api/emails/inbox?limit=20\
> Response: { \"emails\": \[ { \"id\": \"\...\", \"from\": \"\...\",
> \"subject\": \"\...\", \"security_level\": 2, \"preview\": \"\...\" }
> \] }\
> \
> GET /api/emails/{email_id}\
> Response: { \"id\": \"\...\", \"from\": \"\...\", \"subject\":
> \"\...\", \"body\": \"decrypted text\", \"security\": { \"level\": 2,
> \"status\": \"verified\", \"key_id\": \"\...\" } }

## Optional KM Demo Endpoint

> POST /api/km/demo/generate-bank\
> Request: { \"peer_id\": \"bob@example.com\", \"count\": 100,
> \"key_size_bytes\": 1024 }\
> Response: { \"created\": 100, \"peer_id\": \"bob@example.com\" }\
> \
> This endpoint is for hackathon setup/demo only. Never return raw key
> material to frontend.

# QuMail Encryption Envelope

Encrypted content should be a versioned JSON object serialized into a
MIME text part. Base64-encode binary components. This makes messages
portable through regular email servers and makes decryption
deterministic.

> {\
> \"qumail_version\": \"1.0\",\
> \"security_level\": 2,\
> \"algorithm\": \"AES-256-GCM\",\
> \"key_id\": \"alice-bob-00042\",\
> \"sender_qkd_id\": \"alice@example.com\",\
> \"receiver_qkd_id\": \"bob@example.com\",\
> \"nonce_b64\": \"\...\",\
> \"salt_b64\": \"\...\",\
> \"ciphertext_b64\": \"\...\",\
> \"created_at\": \"2026-08-15T\...Z\"\
> }\
> \
> Level 3 change:\
> - algorithm: \"OTP-XOR\"\
> - ciphertext_b64: XOR ciphertext bytes\
> - no nonce required\
> - plaintext_bytes MUST be \<= unused key bytes\
> - a key_id MUST be consumed once only

## Email Subject Convention

A subject may be prefixed with \`\[QuMail L2\]\` or \`\[QuMail L3\]\` to
help users visually identify protected messages, but decryption must
rely on the parsed envelope---not only the subject prefix.

# Development Rules and AI Boundaries

## Use

-   React functional components and hooks only.

-   Tailwind CSS for all UI styling; no Bootstrap and no inline CSS
    unless there is a compelling exception.

-   Axios instance in a centralized frontend API client; API base URL
    from environment variable.

-   FastAPI routers, Pydantic validation, typed Python functions,
    structured logging, and clear service boundaries.

-   Environment variables for all secrets/configuration; commit only
    .env.example.

-   Parameterized SQL queries or ORM operations only.

-   AES-GCM from the cryptography library for Level 2; use HKDF for
    deriving AES keys from QKD material.

-   Bytes-based OTP with strict one-time-use enforcement and size checks
    for Level 3.

-   Try/except with logged, user-safe errors. Preserve traceback in
    backend logs, not frontend response.

-   Accessible semantic HTML, keyboard-friendly components, high
    contrast, and meaningful labels.

## Avoid

-   Do not use Flask, Django, jQuery, Bootstrap, Redux, Webpack, or
    Moment.js for this MVP.

-   Do not use AES-CBC without authentication. Do not use home-grown
    crypto beyond the clearly defined byte XOR demo for OTP.

-   Do not use a hash of a key directly as an AES key when HKDF is
    available.

-   Do not reuse OTP material, truncate messages silently, or generate a
    separate random receiver key that cannot decrypt sender messages.

-   Do not pass email passwords in frontend query parameters or store
    them permanently in localStorage/database.

-   Do not hardcode credentials, API URLs, or keys.

-   Do not expose raw KM keys through frontend API responses.

-   Do not have a catch-all \`except: pass\`, ignore error messages, or
    use console logs as the only error strategy.

-   Do not create components above roughly 300 lines or functions above
    roughly 50 lines without splitting/refactoring.

-   Do not make architecture changes, add dependencies, or broaden scope
    without asking the user first.

-   Do not claim unconditional security for the complete web app; OTP
    mathematical secrecy depends on strict assumptions, and the
    web/email environment still has metadata, endpoint, and
    implementation risks.

## How AI Should Help

-   AI may generate small, reviewed modules; explain errors; suggest
    tests; refactor with minimal changes; and create docs/demo material.

-   AI must first check current phase and the relevant
    architecture/rules in this document.

-   AI should request only the relevant file or error trace, not force
    the user to repeat all context.

-   AI should generate code incrementally, explain where files go, and
    include run/test commands.

-   AI should update the memory section after each completed phase or
    major decision.

## Prompt Template for Claude

> You are helping build QuMail (SIH1523). Read the attached QuMail
> Complete Project Context.\
> Current phase: \[PHASE\].\
> Current task: \[TASK\].\
> Relevant files: \[LIST FILES OR PASTE SNIPPETS\].\
> Constraints: Follow the approved React + FastAPI architecture, Rules,
> security design, and Design System. Do not add libraries or alter
> architecture without asking. Generate only the files/changes needed,
> then provide run and test instructions.

# UI and Design System

## Visual Direction

The interface should feel professional, clear, secure, and
modern---similar in familiarity to Outlook/Gmail, while using a visual
quantum-security identity. Blue is the core product color; purple is
reserved for quantum/QKD features.

## Colors

-   Primary blue: #2563EB (blue-600); hover #1D4ED8 (blue-700).

-   Brand blue: #3B82F6 (blue-500).

-   Quantum accent: #7C3AED (purple-600); hover #6D28D9.

-   Success: #059669; Error: #DC2626.

-   Background: #F9FAFB; card: white; border: #E5E7EB.

-   Primary text: #374151; secondary text: #6B7280.

## Typography

-   Primary font: Inter, with system-ui fallback.

-   Monospace font: JetBrains Mono or Fira Code for visible key snippets
    and ciphertext demonstrations.

-   Page title: 24 px / Tailwind text-2xl, bold.

-   Section heading: 20 px / text-xl, semibold.

-   Body: 16 px / text-base.

-   Labels and metadata: 14 px / text-sm.

## Core UI Components

-   Login page: QuMail logo/lock/key icon, email/account input,
    app-password guidance, connection button, security disclaimer.

-   Top bar: QuMail brand, current account, KM status badge, security
    level selector, logout.

-   Sidebar: Compose, Inbox, Sent, optional QKD Demo/Status.

-   Inbox: email list rows/cards with sender, subject, time, preview,
    and Level 1/2/3 badge.

-   Email detail: decrypted body, encryption result, key ID
    (masked/metadata only), and error state when key is absent.

-   Compose modal: recipient, subject, plaintext body, security
    selector, key-budget warning for OTP, send button.

-   QKD dashboard card: "Simulated KM", available/used key counts, peer
    identity, key size, and a safe visual demonstration of
    generation/sifting.

## Responsive Behavior

-   Use mobile-first Tailwind layout.

-   Sidebar can collapse below md breakpoint.

-   Compose modal should become full screen or near-full width on small
    screens.

-   Never display full keys/ciphertext by default; show short masked
    samples only for the demo.

# Development Phases --- Recommended Sequence

## Phase 0 --- Documentation and Setup Readiness

-   Place the generated markdown files in docs/.

-   Create Git repository, .gitignore, README skeleton, .env.example.

-   Confirm Python, Node, npm, and Gmail App Password setup.

## Phase 1 --- Project Skeleton and Health Checks

-   Create React Vite app and FastAPI backend.

-   Configure Tailwind, CORS, centralized frontend API client, and
    /api/health.

-   Create SQLite initialization and basic project structure.

-   Deliverable: frontend starts at localhost:5173; backend starts at
    localhost:8000; Swagger at /docs.

## Phase 2 --- Simulated Key Manager First

-   Implement SQLite key-bank schema and mock KM interface.

-   Seed matching demo key banks for Alice and Bob / paired peer
    identities.

-   Create status/reserve/get-by-id/consume functions and tests.

-   Optional: add a lightweight BB84 visualization/simulation only after
    basic KM works.

-   Deliverable: key-bank dashboard/status works and explicit key IDs
    are stable.

## Phase 3 --- Encryption Unit Tests

-   Implement Level 1 pass-through.

-   Implement HKDF + AES-256-GCM Level 2 and round-trip test.

-   Implement byte-based OTP Level 3 with length validation, key
    consumption, and round-trip test.

-   Implement JSON envelope serializer/parser.

-   Deliverable: all encryption tests pass before connecting Gmail.

## Phase 4 --- Gmail Email Service

-   Implement SMTP send and IMAP inbox retrieval in email_service.py.

-   Implement MIME creation/parsing and safe handling of plain text.

-   Use Gmail App Password for local demo; validate errors well.

-   Deliverable: can send and retrieve a standard Level 1 email.

## Phase 5 --- Secure Email Integration

-   Connect send endpoint to KM and encryption service.

-   Send QuMail envelopes for Level 2 and Level 3.

-   Parse/decrypt retrieved QuMail messages by explicit key ID.

-   Deliverable: end-to-end Alice-to-Bob flow works for all levels.

## Phase 6 --- React User Experience

-   Build login/connect page, dashboard, sidebar, inbox, detail view,
    compose modal, security selector, key-status card.

-   Connect frontend API calls with loading/error/success states.

-   Apply Design System consistently.

-   Deliverable: polished, demoable browser UI.

## Phase 7 --- Attachments, Edge Cases, and Polish

-   Only add encrypted attachment support if core text-mail flow is
    stable.

-   For OTP attachments, enforce strict per-file key budget and do not
    reuse key material.

-   Add empty-state, invalid-login, key-unavailable,
    tampered-ciphertext, and oversized-OTP-message handling.

-   Add QKD simulation visual/demo page and key-bank telemetry.

## Phase 8 --- Demo, Documentation, and Backup

-   Run end-to-end tests for all levels.

-   Prepare architecture diagram, README, API documentation, and demo
    script.

-   Record a backup screen capture.

-   Prepare Q&A: simulation vs physical QKD, key synchronization, OTP
    limitations, AES-GCM security, ETSI KM replacement path.

## Why This Sequence Is Better

Build KM and encryption before Gmail UI because the key lifecycle is the
most important part of the SIH problem. It prevents a visually
impressive interface with incorrect sender/receiver key synchronization.
The frontend should be built after backend contracts are stable, though
basic UI scaffolding can be created in parallel.

# 4--5 Day Plan

## Day 1

-   Phase 0 + Phase 1: repository, docs, Vite, Tailwind, FastAPI, CORS,
    health endpoint, SQLite.

-   Start Phase 2: mock KM schema, key-bank generation, status endpoint.

-   Target outcome: working skeleton and visible key-bank status.

## Day 2

-   Finish mock KM and test explicit key lookup.

-   Implement encryption module and unit tests for AES-GCM and OTP.

-   Optional lightweight BB84 explanation/demo---not a blocker for
    actual app function.

-   Target outcome: keys and cryptographic round trips work locally.

## Day 3

-   Implement SMTP/IMAP integration and Level 1 send/receive.

-   Integrate encrypted envelope send/decrypt receive.

-   Target outcome: backend end-to-end test from two demo accounts.

## Day 4

-   Create full React dashboard, inbox, compose modal, security
    selector, QKD status cards.

-   Connect all APIs; add safe loading/errors.

-   Target outcome: clean web demo.

## Day 5

-   Fix integration issues; add visual QKD demo; optional attachments
    only if stable.

-   Write README, presentation, architecture diagram, and backup video.

-   Target outcome: strong SIH demo and explanation.

# AI Tool Workflow

## Claude / Claude Code

-   Best for architecture-aware backend modules, tests, debugging
    tracebacks, API schemas, encryption-service review, and explaining
    code.

-   Give Claude this context document plus only the current file(s) and
    error(s).

-   Ask it to generate incremental patches, not an unreviewed full
    project dump.

## Lovable

-   Best for rapidly producing React/Tailwind visual layouts: login,
    dashboard, inbox, compose modal, QKD status cards.

-   Use it for UI scaffolding, then move/export code into the approved
    Vite frontend structure.

-   Do not rely on it for cryptography, Key Manager security logic, or
    Gmail integration.

## Gemini Pro / Antigravity / Cursor

-   Use for code explanation, alternatives, UI iteration, refactoring,
    and debugging.

-   Keep one AI as the "architectural source of truth" by feeding this
    document to it; avoid merging large conflicting code generations
    from multiple agents.

-   Use Git commits before large AI changes so you can revert easily.

## Useful Prompts

> 1\) Phase 1\
> Read the QuMail context. We are in Phase 1. Generate only the FastAPI
> skeleton with health route, CORS configuration, settings from .env,
> structured logging, and requirements.txt. Follow the approved folder
> layout.\
> \
> 2) Key Manager\
> Read the QuMail context. Implement the mock_key_manager.py service
> with SQLite. It must create paired sender/receiver key records with
> the same key_id, reserve a key by peer, retrieve a key by explicit
> key_id, and consume OTP keys exactly once. Include pytest tests.\
> \
> 3) Encryption\
> Read the QuMail context. Implement encryption_service.py: Level 1,
> AES-256-GCM using HKDF-SHA256, and byte-based OTP. Create a versioned
> JSON envelope. Enforce OTP plaintext \<= key bytes and no key reuse.
> Include tests.\
> \
> 4) UI\
> Read the QuMail context and Design System. Build DashboardPage,
> Sidebar, Inbox list, ComposeModal, SecurityLevelSelector, and
> QKDStatusCard with React + Tailwind. Use Axios API client; no mock
> cryptography in frontend.\
> \
> 5) Debugging\
> Read the QuMail context. Current phase is \[X\]. Here is the error and
> relevant file. Diagnose root cause, propose the smallest safe fix,
> provide a patch, and explain how to test it.

# Testing Checklist

## Key Manager

-   Key bank initializes with expected count and expected key size.

-   Alice/Bob paired records share the same key ID and key material only
    inside backend/KM.

-   Status count changes when key is reserved/consumed.

-   Requesting missing key ID returns a clear not-found error.

-   Consumed OTP key cannot be reused.

## Encryption

-   Level 1 returns original body.

-   AES-GCM encrypt/decrypt round-trip returns exactly the original
    UTF-8 text.

-   Tampering with AES-GCM ciphertext/nonce fails authentication.

-   OTP encrypt/decrypt round-trip returns exactly original bytes.

-   OTP rejects plaintext longer than available key bytes.

-   OTP key reuse attempt fails.

-   Envelope parser rejects malformed/unsupported versions safely.

## Email Integration

-   Gmail connection succeeds with a valid app password and gives useful
    error with invalid credentials.

-   Level 1 email sends and appears in recipient inbox.

-   Level 2 email arrives encrypted over provider transport and decrypts
    in recipient QuMail.

-   Level 3 small email decrypts correctly and consumes exactly one key.

-   A normal Gmail client sees the protected envelope/ciphertext rather
    than plaintext; this demonstrates application-layer encryption.

-   Missing key/tampered body shows a user-safe error and does not show
    garbage plaintext.

## UI

-   Security level selection is visible before send.

-   OTP UI shows a length/key-budget limitation before sending.

-   Inbox badges correctly show standard, AES-QKD, or OTP-QKD.

-   Loading states prevent duplicate sends.

-   All major errors have understandable messages.

-   Layout works at laptop and mobile widths.

# Hackathon Demo Narrative

27. Open QuMail and show the simulated Key Manager status: Alice/Bob
    have a pre-generated 100-key bank, 1 KB each.

28. Briefly explain: physical QKD distributes keys; QuMail is the
    application-layer email client that consumes those keys through a
    replaceable KM interface.

29. Send a Level 1 mail to show normal email behavior.

30. Send a Level 2 mail: select "Quantum-aided AES", show key ID/status,
    send, receive at Bob, and show verified decryption.

31. Send a short Level 3 mail: select OTP, show available key budget and
    one-time consumption, receive/decrypt successfully.

32. Open ordinary Gmail/raw message view to show that the body is an
    encrypted QuMail envelope, not plaintext.

33. Show key count reduction / audit event after OTP use.

34. Conclude with modular future path: swap mock KM with ETSI GS QKD
    014-compatible real Key Manager and connect actual QKD
    hardware/network.

## Likely Judge Questions and Answers

-   "Is this real QKD?" --- The prototype simulates the Key Manager/QKD
    service because physical QKD hardware is not available. The client
    is architected around a KM abstraction and QKD key-delivery concepts
    so it can be upgraded to a real ETSI-compatible service.

-   "How can both sides decrypt?" --- Both local KMs are assumed to hold
    pre-shared paired keys. Sender includes key_id in encrypted
    metadata; receiver requests the same key by ID from its own KM.

-   "Why application-layer encryption?" --- SMTP/IMAP compatibility is
    preserved. Existing providers transport the ciphertext without
    needing modification.

-   "Why OTP?" --- With truly random secret key material equal to
    message length and used once, OTP has perfect secrecy. The app
    enforces the key-length and one-time-use constraints in the
    prototype.

-   "Why AES-GCM for Level 2?" --- It is authenticated encryption, so it
    provides confidentiality and tamper detection. QKD key material is
    used through HKDF to derive the AES key.

-   "What are limitations?" --- Real endpoint security, email metadata,
    authentication, simulated QKD, provider credentials, and
    key-management operations remain important. The prototype does not
    claim end-to-end system-level unconditional security.

# Current Memory / Status

Last updated: 15 August 2026, 14:29 IST (based on this conversation).

## Completed Planning Work

-   Problem statement understood and scoped.

-   React frontend + Python FastAPI backend selected.

-   Architecture, requirements, stack, design system, rules, and phase
    plan defined.

-   Six standalone Markdown docs were generated: PRD.md,
    Architecture.md, Rules.md, Phases.md, Design.md, Memory.md.

-   A ZIP package containing those docs was previously generated.

-   This consolidated DOCX was requested so Claude can understand
    everything from one document.

## Current Phase

Phase 1 --- Project Skeleton and Health Checks. No confirmed source code
implementation has been completed yet.

## Immediate Next Actions

35. Create a local qumail repository and docs/ folder; place the six
    markdown files there.

36. Initialize backend and frontend using the approved folder structure.

37. Create .env.example and .gitignore before adding credentials.

38. Implement /api/health and React starter page.

39. Implement mock KM/key-bank before Gmail integration.

40. Commit baseline: \`chore: initialize QuMail React and FastAPI
    skeleton\`.

## Memory Update Format

> When a phase changes, append/update:\
> - Timestamp\
> - Active phase\
> - Completed tasks\
> - Files changed\
> - Important design/security decisions\
> - Known blockers/errors\
> - Exact next task\
> \
> Keep this concise. An AI should read this section first for token
> efficiency.

# Final Instruction to AI

Treat this document as the project contract. Start from the current
phase, work incrementally, preserve the security/key-ID lifecycle, keep
the QKD simulation honest, prioritize a working end-to-end demo, and ask
before changing any approved major decision.
