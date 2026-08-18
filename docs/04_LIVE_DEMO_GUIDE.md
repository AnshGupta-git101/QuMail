# Live Demo Script - Step by Step

Practice this entire demo 10+ times before the presentation. Time it: should take 3-4 minutes.

---

## Pre-Demo Setup (Do This BEFORE the Presentation)

1. Start the backend server: `cd backend && python -m uvicorn app.main:app --reload`
2. Start the frontend: `cd frontend && npm run dev`
3. Open browser to `http://localhost:5173`
4. Make sure the login page is showing
5. Clear any existing sessions (refresh the page)
6. Have a backup screenshot ready in case something fails

---

## Demo Script: 4 Minutes

### Scene 1: Login Page (15 seconds)

**What judges see:** Clean login page with "Launch Interactive Demo" button

**Say:**
> "This is QuMail. Let me walk you through the complete quantum-secured email flow. We have two demo accounts pre-configured with QKD keys."

**Action:** Point to the "Launch Interactive Demo" button but DON'T click it yet.

---

### Scene 2: Connect as Alice (20 seconds)

**Action:** Click "Connect as Alice" button

**What judges see:** Alice's inbox loads with key bank stats

**Say:**
> "Alice is now connected. Notice the key bank status on the left - we have quantum-distributed keys ready to use. These are 1024-byte shared keys between Alice and Bob, generated through our BB84 simulation."

**Point to:** Sidebar key bank display (available keys, used percentage)

---

### Scene 3: Compose Encrypted Email (45 seconds)

**Action:** Click "Compose" button

**What judges see:** Compose modal with encryption level selector

**Say:**
> "When Alice composes an email, she chooses the encryption level. Watch this -"

**Action:** Type "Test Subject" and a short body. Select Level 2 (AES-256-GCM).

**Say:**
> "Level 2 uses AES-256-GCM with a QKD-derived key. The key goes through HKDF-SHA256 to derive a 32-byte AES key. This is the same encryption banks use, but the key comes from quantum physics instead of math."

**Action:** Set recipient to bob@example.com, click Send

**What judges see:** Sending animation, then success

**Say:**
> "The email was encrypted and sent. Notice - the key was reserved, used for encryption, and consumed. That key can never be reused. This is critical for OTP security."

---

### Scene 4: Switch to Bob (15 seconds)

**Action:** Disconnect (or open new browser tab). Connect as Bob.

**Say:**
> "Now let's see this from Bob's perspective."

---

### Scene 5: Bob Receives & Decrypts (30 seconds)

**What judges see:** Bob's inbox with the encrypted email

**Action:** Click on the email from Alice

**Say:**
> "Bob receives the encrypted email. The system automatically detects the QuMail envelope, finds the corresponding QKD key, and decrypts the body using AES-256-GCM."

**What judges see:** Decrypted email with verification status

**Point to:** Decryption status badge ("Verified" or "Decrypted")

**Say:**
> "The green badge means AES-GCM's authentication tag verified successfully. The email hasn't been tampered with. This is authenticated encryption - confidentiality AND integrity."

---

### Scene 6: QBER Dashboard (30 seconds)

**Action:** Navigate to Quantum Lab > QBER Dashboard

**What judges see:** Real-time QBER gauge, key rate chart, live history graph

**Say:**
> "This is our real-time QBER monitoring dashboard. It shows the quantum bit error rate between Alice and Bob's channel. Currently at 2-3% - this is normal channel noise."

**Point to:** The gauge, the key rate chart, the threshold markers

**Say:**
> "The red line at 11% is our security threshold based on the Shor-Preskill proof. Above this, we abort key exchange because an eavesdropper has likely intercepted the channel."

---

### Scene 7: Eavesdropper Simulation (30 seconds)

**Action:** Navigate to Quantum Lab > BB84 Protocol (or use the eavesdrop toggle on QBER dashboard)

**Action:** Click "Simulate Eve" button

**What judges see:** QBER rising rapidly, red ABORT warning appears

**Say:**
> "Now watch what happens when Eve intercepts the quantum channel. The QBER is rising... 5%... 10%... 11% - ABORT! The system detected the eavesdropper."

**Point to:** QBER bar turning red, ABORT message

**Say:**
> "This is the fundamental advantage of QKD. With RSA or AES alone, you'd never know someone is listening. With quantum keys, eavesdropping is physically detectable. This is not a feature - it's a law of physics."

---

### Scene 8: Closing the Demo (15 seconds)

**Action:** Navigate to Security Overview or Architecture page

**Say:**
> "QuMail demonstrates that quantum-secured email is not science fiction. We've implemented the complete pipeline: quantum key distribution, encrypted transmission, authenticated decryption, and eavesdropper detection. The architecture is compatible with ETSI QKD standards, ready for real hardware deployment."

**End the demo here.**

---

## Demo Backup Plans

### If the backend doesn't start:
> "Let me show you the architecture diagram instead..."
> Navigate to Architecture Diagram page and walk through the components.

### If emails don't send:
> "The email layer demonstrates the encryption pipeline. Let me show you the BB84 protocol visualization instead..."
> Navigate to BB84 Protocol Trace page.

### If QBER dashboard shows errors:
> "Let me demonstrate the eavesdropper detection with our simulation..."
> Use the BB84 Trace page which has a built-in Eve toggle.

### If anything breaks:
> "This demonstrates a real production system under development. Let me walk you through the architecture and security proofs instead..."
> Show Architecture Diagram + Security Proofs pages.

---

## Key Phrases to Use During Demo

| When showing... | Say this... |
|---|---|
| Key bank | "Pre-shared QKD keys, 1024 bytes each" |
| Encryption selector | "Three levels: classical, AES+QKD, OTP+QKD" |
| Send button | "Key is reserved, encrypted, consumed on success" |
| Decryption badge | "AES-GCM authentication tag verified" |
| QBER gauge | "Real-time quantum bit error monitoring" |
| Eve simulation | "QBER exceeds 11%, eavesdropper detected, abort" |
| Architecture diagram | "Full-stack: React, FastAPI, SQLite, AES-256-GCM" |

---

## Demo Timing

| Step | Duration | Cumulative |
|------|----------|------------|
| Login page | 15s | 0:15 |
| Connect Alice | 20s | 0:35 |
| Compose & send | 45s | 1:20 |
| Switch to Bob | 15s | 1:35 |
| Decrypt email | 30s | 2:05 |
| QBER dashboard | 30s | 2:35 |
| Eve simulation | 30s | 3:05 |
| Closing | 15s | 3:20 |

**Total: ~3.5 minutes** (within the 4-minute demo window)
