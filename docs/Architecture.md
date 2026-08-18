# QuMail - System Architecture

---

## 1. App Flow & Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │ Login Page  │  │ Dashboard   │  │ Compose     │          │
│  │             │  │ (Inbox)     │  │ Modal       │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
│                          ↓ Axios HTTP Requests               │
└─────────────────────────────────────────────────────────────┘
                          ↓ REST API (JSON)
┌─────────────────────────────────────────────────────────────┐
│                  FastAPI Backend (Python)                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │ /api/login  │  │ /api/send   │  │ /api/recv   │          │
│  │ POST        │  │ POST        │  │ GET         │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
│                          ↓                                   │
│  ┌─────────────────────────────────────────────────┐        │
│  │              Encryption Module                   │        │
│  │  - Level 1: Pass-through                         │        │
│  │  - Level 2: AES-256 (quantum key → SHA256 seed)  │        │
│  │  - Level 3: One-Time Pad (XOR operation)         │        │
│  └─────────────────────────────────────────────────┘        │
│                          ↓                                   │
│  ┌─────────────────────────────────────────────────┐        │
│  │              Key Manager (QKD)                   │        │
│  │  - BB84 Protocol Simulation (Qiskit)             │        │
│  │  - SQLite Key Bank (100 keys × 1024 bits)        │        │
│  │  - ETSI QKD 014 API Mock                         │        │
│  └─────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
                          ↓ SMTP/IMAP (TLS/SSL)
┌─────────────────────────────────────────────────────────────┐
│                  Gmail Servers                               │
│  ┌─────────────┐  ┌─────────────┐                            │
│  │ SMTP        │  │ IMAP        │                            │
│  │ smtp.gmail.com:587 │ imap.gmail.com:993 │                │
│  └─────────────┘  └─────────────┘                            │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow (Send Email)

1. **User composes email** → React frontend
2. **Selects security level** (1/2/3) → State management
3. **Clicks "Send"** → Axios POST to `/api/send-email`
4. **Backend receives request** → FastAPI endpoint
5. **Fetch quantum key** → Key Manager (SQLite)
6. **Encrypt message** → Encryption module (AES or OTP)
7. **Create MIME email** → Attach encrypted body
8. **Send via SMTP** → Gmail server
9. **Response** → Success/failure to frontend

### Data Flow (Receive Email)

1. **User clicks "Refresh"** → React frontend
2. **Axios GET** → `/api/receive-emails`
3. **Backend fetches** → IMAP server
4. **Parse emails** → Extract body, subject, sender
5. **Detect security level** → From subject tag
6. **Fetch quantum key** → Key Manager
7. **Decrypt if needed** → Encryption module
8. **Return emails** → JSON response
9. **Display in UI** → React components

---

## 2. Folder & File Structure

```
qumail/
│
├── backend/
│   ├── main.py                  # FastAPI app, routes, CORS
│   ├── email_service.py         # SMTP/IMAP logic, MIME handling
│   ├── encryption.py            # AES-256, OTP encryption/decryption
│   ├── qkd_simulation.py        # BB84 protocol, Qiskit integration
│   ├── key_manager.py           # Quantum key CRUD, SQLite operations
│   ├── database.py              # SQLAlchemy models, DB initialization
│   ├── models.py                # Pydantic schemas for API
│   ├── requirements.txt         # Python dependencies
│   ├── .env                     # Environment variables (Gmail creds)
│   └── quantum_keys.db          # SQLite database (auto-generated)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx        # Login page with form validation
│   │   │   ├── Dashboard.jsx    # Main layout, security level selector
│   │   │   ├── Sidebar.jsx      # Navigation (Inbox, Sent, Compose)
│   │   │   ├── EmailList.jsx    # Email list view with refresh
│   │   │   ├── ComposeEmail.jsx # Compose modal with encryption
│   │   │   ├── QKDDemo.jsx      # Visual QKD key generation demo
│   │   │   └── EmailDetail.jsx  # (Future) Individual email view
│   │   ├── App.jsx              # React Router setup
│   │   ├── main.jsx             # React entry point
│   │   ├── index.css            # Tailwind imports
│   │   └── utils/
│   │       └── api.js           # Axios instance, API helpers
│   │
│   ├── public/
│   │   └── favicon.ico
│   │
│   ├── package.json             # Node dependencies
│   ├── tailwind.config.js       # Tailwind configuration
│   ├── postcss.config.js        # PostCSS config
│   ├── vite.config.js           # Vite bundler config
│   └── index.html               # HTML entry point
│
├── docs/
│   ├── PRD.md                   # This file
│   ├── Architecture.md          # Architecture documentation
│   ├── Rules.md                 # Development rules
│   ├── Phases.md                # Development phases
│   ├── Design.md                # Design system
│   └── Memory.md                # Current state tracking
│
├── README.md                    # Project overview, setup instructions
├── .gitignore                   # Git ignore rules
└── demo-script.md               # Hackathon demo script
```

---

## 3. Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI framework |
| Vite | 5.x | Build tool, dev server |
| Tailwind CSS | 3.x | Styling |
| Axios | 1.x | HTTP client |
| React Router | 6.x | Client-side routing |
| React Hook Form | 7.x | Form handling |
| Lucide React | Latest | Icons |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.10+ | Programming language |
| FastAPI | 0.100+ | Web framework, API |
| Uvicorn | 0.23+ | ASGI server |
| SQLAlchemy | 2.x | ORM (optional, using raw SQLite) |
| Cryptography | 41.x | AES encryption |
| Qiskit | 0.44+ | QKD simulation |
| Pydantic | 2.x | Data validation |
| python-dotenv | 1.x | Environment variables |

### Database
| Technology | Version | Purpose |
|------------|---------|---------|
| SQLite | 3.x | Key storage (quantum_keys.db) |

### External Services
| Service | Protocol | Purpose |
|---------|----------|---------|
| Gmail SMTP | TLS:587 | Sending emails |
| Gmail IMAP | SSL:993 | Receiving emails |

### Development Tools
- **Code Editor**: Cursor / VS Code
- **AI Tools**: Claude Code, Lovable, Bolt.new
- **Version Control**: Git, GitHub
- **API Testing**: Swagger UI (auto-generated by FastAPI)
- **Design**: Figma / Excalidraw (architecture diagrams)

---

**Document Version**: 1.0  
**Last Updated**: 2026-08-15
