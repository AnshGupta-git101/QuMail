# QuMail — Test Checklist & Device Matrix

Status of the automated checks run on **2026-08-16 (Windows 11, localhost)** and the
manual matrix to finish on-device.

---

## ✅ Automated Checks (already passing — re-run anytime)

| # | Check | Command | Result |
|---|-------|---------|--------|
| 1 | Backend unit tests | `backend: .venv\Scripts\python -m pytest app\tests -q` | **31 passed** |
| 2 | Frontend production build | `frontend: npm run build` | **built OK** |
| 3 | API health | `GET /api/health` | `{"status":"ok"}` |
| 4 | Swagger docs | `GET /docs` | **200** |
| 5 | Frontend serves | `GET :4173/` (vite preview) | **200**, QuMail title + `#root` |
| 6 | E2E Alice→Bob (L3) | HTTP script | connect → bank → send → decrypt `verified` → logout → 401 |

### E2E results captured

- L3 send returns `key_id` + raw envelope
- Sender key consumed (5 → 4 available, `used_keys` 1)
- Bob decrypts to plaintext, `decryption_status: verified`
- Logout invalidates session (inbox → 401)

---

## 🧪 Manual / Device Matrix (complete before demo)

| Scenario | Win 11 laptop | Chrome | Edge | Phone (mobile view) |
|----------|:---:|:---:|:---:|:---:|
| Login page renders + demo shortcut | ☐ | ☐ | ☐ | ☐ |
| Visual QKD Demo runs (Eve on/off) | ☐ | ☐ | ☐ | ☐ |
| Connect Alice → key bank auto-seeds (100) | ☐ | ☐ | ☐ | ☐ |
| Compose L1/L2/L3 → send → Sent Items | ☐ | ☐ | ☐ | ☐ |
| Hacker's View shows ciphertext | ☐ | ☐ | ☐ | ☐ |
| Connect Bob → message decrypts `verified` | ☐ | ☐ | ☐ | ☐ |
| Oversized L3 rejected with key-budget error | ☐ | ☐ | ☐ | — |
| Manage Key Bank modal (usage bar, generate) | ☐ | ☐ | ☐ | ☐ |
| Mobile: sidebar hamburger + backdrop works | — | — | — | ☐ |
| Logout works | ☐ | ☐ | ☐ | ☐ |

**How to start both servers:**
```bash
# terminal 1 — backend
cd backend; .venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
# terminal 2 — frontend
cd frontend; npm run dev
```
Open http://localhost:5173, use `alice@example.com` / `bob@example.com` with
password `demo-app-password`.

---

## Known limitations (state honestly if asked)

- QKD is simulated (paired key banks) — real hardware via ETSI KM swap.
- Sessions are in-memory; restart clears logins.
- Demo mail for `@example.com` lives in an in-memory buffer (not persisted).
- Only message bodies are encrypted; headers (subject shown to recipient) are not.
