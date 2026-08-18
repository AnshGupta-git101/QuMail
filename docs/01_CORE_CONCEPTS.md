# Core Concepts You Must Learn

This document covers every concept you need to understand to explain QuMail confidently to SIH jury members. Read this 3 times before your presentation.

---

## 1. What is Quantum Key Distribution (QKD)?

**One-line:** Two people create a shared secret key using quantum physics, so any eavesdropper is automatically detected.

**How it works (plain English):**
- Alice sends photons (light particles) to Bob through a quantum channel (like a fiber optic cable)
- Each photon is polarized in a random direction using one of two "bases" (like choosing a measuring angle)
- Bob measures each photon using a random base
- After all photons are sent, Alice and Bob publicly compare WHICH bases they used (not the bit values)
- They keep only the bits where they used the same base = "sifted key"
- Any eavesdropper (Eve) who measures the photons disturbs them, introducing errors (QBER)

**Why it matters:** Unlike RSA/AES where security depends on math being hard to break, QKD security depends on the laws of physics. Breaking it means breaking quantum mechanics itself.

---

## 2. BB84 Protocol (the specific QKD protocol we use)

**Named after:** Charles Bennett and Gilles Brassard (1984)

**The 6 phases:**



| Phase | What Happens | Alice | Bob |
|-------|-------------|-------|-----|
| 1. Photon Preparation | Alice sends photons in random bases | Chooses random bits + random bases (+ or x) | - |
| 2. Quantum Channel | Photons travel through fiber optic | Sends polarized photons | Receives photons |
| 3. Bob Measures | Bob measures in random bases | - | Chooses random bases, measures |
| 4. Basis Sifting | Public discussion of bases (not values) | Reveals which bases she used | Reveals which bases he used |
| 5. QBER Estimation | Check error rate on a subset | - | - |
| 6. Privacy Amplification | Distill final secure key | - | - |

**Key insight for judges:** "We implemented a full BB84 simulation in our backend's MockKeyManager that models all 6 phases, including photon preparation, basis sifting, and QBER estimation."

---

## 3. What is QBER (Quantum Bit Error Rate)?

**Definition:** The percentage of bits that differ between Alice's and Bob's sifted keys.

**Thresholds (memorize these):**
- **0-5%:** Secure. Normal channel noise. Proceed with key distillation.
- **5-11%:** Noisy. Might be environmental noise or mild eavesdropping. Increase error correction.
- **>11%:** COMPROMISED. Eve has almost certainly intercepted the channel. ABORT key exchange.

**Why 11%?** The Shor-Preskill security proof (2000) proves that below 11% QBER, privacy amplification can still produce a secure key. Above 11%, Eve has gained too much information.

**Our implementation:** `get_qber_stats()` in `mock_key_manager.py` computes QBER with a 2% baseline noise model, matching real-world fiber optic conditions.

---

## 4. The Three Encryption Levels (our contribution)

### Level 1: Classical (Plain SMTP/TLS)
- No QKD involvement
- Standard email encryption (TLS in transit)
- Vulnerable to quantum computer attacks on RSA/ECC
- **Use case:** Regular email, low sensitivity

### Level 2: AES-256-GCM + QKD (recommended)
- Uses QKD-derived key via HKDF-SHA256 to derive an AES key
- AES-256-GCM provides authenticated encryption (confidentiality + integrity)
- Fresh 12-byte nonce per message
- **Use case:** Sensitive emails, enterprise communication



**How the key derivation works:**
```
QKD Key (1024 bytes) 
  -> HKDF-SHA256(salt, info="qumail|alice|bob|level2-aes")
  -> 32-byte AES key
  -> AES-256-GCM encrypt(email_body)
```

### Level 3: OTP-XOR + QKD (information-theoretically secure)
- One-Time Pad: ciphertext = plaintext XOR key
- Key must be exactly the same length as the message
- Key is consumed (used once, never reused)
- **Unbreakable** even with infinite computing power (Shannon, 1949)
- Limited to 1024 bytes per email in our demo
- **Use case:** Top-secret communication, diplomatic messages

**Why L3 is special for the jury:** "L3 provides information-theoretic security - meaning even a quantum computer with unlimited power cannot break it. This is mathematically proven, not just computationally hard."

---

## 5. No-Cloning Theorem

**What:** An unknown quantum state cannot be perfectly copied.

**Why it matters for QKD:** Eve cannot make a copy of the photon, measure it, and send the original to Bob. She MUST choose which base to measure in - and if she chooses wrong, she introduces errors.

**Quote for judges:** "The no-cloning theorem is the fundamental physical principle that makes QKD secure. It's not a computational assumption - it's a law of physics."

---

## 6. Heisenberg Uncertainty Principle

**What:** You cannot measure certain pairs of properties simultaneously with perfect precision.

**In QKD context:** Measuring a photon in the wrong basis (rectilinear vs diagonal) irreversibly changes its state 50% of the time, introducing detectable errors.

---

## 7. Cryptographic Envelope

**What our system sends over the wire (for L2/L3):**
```json
{
  "version": "1.0",
  "algorithm": "aes-256-gcm",
  "key_id": "qk-42",
  "nonce": "base64-encoded-nonce",
  "ciphertext": "base64-encoded-ciphertext"
}
```

**Why envelope design matters:** It's self-describing. The receiver knows exactly which algorithm to use and which key to look up. Version field enables future upgrades.

---

## 8. Key Lifecycle (important for demo)

```
available -> reserved -> consumed
     ^                      |
     |______________________|
           (release on failure)
```

1. **Reserve:** Sender claims a key (no one else can use it)
2. **Encrypt:** Key is used to encrypt the email
3. **Send:** Email is transmitted
4. **Consume:** Only AFTER successful send, key is marked as used
5. **Release:** If send fails, key goes back to "available" (never wasted)

**Why judges care:** "We implemented a commit-after-success pattern. QKD keys are expensive to produce in real systems. Our key lifecycle ensures zero waste."

---

## 9. Post-Quantum Cryptography vs QKD

| | Post-Quantum Crypto (PQC) | QKD |
|---|---|---|
| **What** | New math algorithms resistant to quantum computers | Physics-based key distribution |
| **Examples** | ML-KEM (CRYSTALS-Kyber), ML-DSA (CRYSTALS-Dilithium) | BB84, E91, B92 |
| **Security basis** | Computational hardness | Laws of physics |
| **Infrastructure** | Software only | Needs fiber optic / satellite |
| **Maturity** | NIST standardized (2024) | Deployed in limited networks |

**Our position:** QuMail supports both QKD (L2/L3) and classical (L1). We compare against PQC in our Security Comparison Table. The future is hybrid.

---

## 10. Key Terms for the Presentation

| Term | What to say |
|------|-------------|
| QKD | "Quantum Key Distribution - creating shared keys using quantum physics" |
| BB84 | "The original QKD protocol by Bennett and Brassard, 1984" |
| QBER | "Quantum Bit Error Rate - measures eavesdropping detection" |
| AES-256-GCM | "Authenticated encryption standard - provides confidentiality and integrity" |
| OTP | "One-Time Pad - mathematically unbreakable encryption" |
| HKDF | "Key derivation function - stretches QKD keys into usable encryption keys" |
| Eavesdropper | "An adversary (Eve) trying to intercept the quantum channel" |
| Sifting | "The process of keeping only bits where Alice and Bob used matching bases" |
| Privacy Amplification | "Compressing a partially-secret key into a fully-secret shorter key" |
| Information-theoretic security | "Security that holds against unlimited computing power" |
| No-cloning theorem | "Quantum states cannot be perfectly copied" |
| Envelope | "Self-describing encrypted payload format" |
