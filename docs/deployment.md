# QuMail — Deployment Guide (Optional, Post-Hackathon)

This app is designed to run 100% locally for the demo. This guide documents the
**optional** deployment path: **Vercel** for the static frontend and **Render** for the
FastAPI backend. Config files are committed and ready to use.

> Note: the session store is in-memory and demo mail is an in-memory buffer, so a
> deployed instance is for showcasing the UI — not multi-user production yet (see Q&A).

---

## 1. Backend → Render

`render.yaml` at the repo root declares the service. Either click **"New → Blueprint"**
in the Render dashboard and connect the GitHub repo, or create the service manually:

- **Root Directory**: `backend`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path**: `/api/health`
- **Environment variables**:
  - `ENVIRONMENT=production`
  - `CORS_ORIGINS=https://<your-frontend>.vercel.app`
  - `DATABASE_PATH=/var/data/qumail.db` *(mount a disk so keys persist)*
- **Disk**: mount at `/var/data` (1 GB is plenty)

After deploy, note the public URL, e.g. `https://qumail-api.onrender.com`.

---

## 2. Frontend → Vercel

`frontend/vercel.json` is already in place (Vite SPA + rewrite). To deploy:

1. Import the `qumail/frontend` directory as a Vercel project
   (framework preset: **Vite**).
2. Add the environment variable:
   - `VITE_API_BASE_URL = https://qumail-api.onrender.com`
3. Deploy. Open the produced URL, e.g. `https://qumail-frontend.vercel.app`.

The client already reads `VITE_API_BASE_URL` with a localhost fallback
(`frontend/src/api/client.js`).

---

## 3. Final Wiring Check

| Item | Value |
|------|-------|
| Frontend URL | `https://qumail-frontend.vercel.app` |
| Backend URL | `https://qumail-api.onrender.com` |
| Vercel env var | `VITE_API_BASE_URL=https://qumail-api.onrender.com` |
| Render env var | `CORS_ORIGINS=https://qumail-frontend.vercel.app` |

Verify: open the frontend URL → demo login → send L2/L3 Alice→Bob →
Hacker's View shows ciphertext.

---

## 4. Going Further (Production)

1. Replace `services/mock_key_manager.py` with an **ETSI QKD 014** KM client.
2. Move sessions to **Redis** (`core/session.py`) and SQLite to **PostgreSQL** (`db/database.py`).
3. Enable real SMTP/IMAP via app passwords (`.env`) — **demo accounts stay available**
   and are deliberately skipped for `@example.com`.
