# Video & Learning Resources

Watch these in order. Total time: ~4 hours. This will make you the most knowledgeable person in the room.

---

## Tier 1: MUST WATCH (Before Presentation)

### Understanding QKD & BB84
1. **"Quantum Cryptography Explained" - Veritasium** (18 min)
   - https://www.youtube.com/watch?v=8pTK01GROxI
   - Best intro to QKD for non-physicists. Watch this first.

2. **"How Quantum Cryptography Works" - MinutePhysics** (5 min)
   - https://www.youtube.com/watch?v=gsLiU37BQ30
   - Quick visual explanation of photon polarization and bases

3. **"BB84 Quantum Key Distribution" - Jean-Pierre Tilley** (12 min)
   - Search: "BB84 protocol explained step by step"
   - Detailed walkthrough of all 6 phases

4. **"Quantum Key Distribution (QKD) - Computerphile"** (11 min)
   - https://www.youtube.com/watch?v=UVLgTncoXg0
   - Excellent for understanding why Eve can't intercept without detection

### Understanding the Threat
5. **"How Quantum Computers Break Encryption" - Veritasium** (20 min)
   - https://www.youtube.com/watch?v=-UrdExQW0pM
   - Explains Shor's algorithm and why RSA is vulnerable

6. **"What is Post-Quantum Cryptography" - Cloudflare** (15 min)
   - https://www.youtube.com/watch?v=d0pOEAMNbvc
   - Context for PQC vs QKD debate

---

## Tier 2: RECOMMENDED (Deep Understanding)

### Quantum Physics Background
7. **"Quantum Mechanics for Dummies" - Looking Glass Universe** (playlist)
   - https://www.youtube.com/playlist?list=PLoaVOjvkzQtyjhV55wZcdicAz5KexgKvm
   - Polarization, measurement, superposition - the physics behind QKD

8. **"No-Cloning Theorem" - minutephysics** (4 min)
   - Search: "no cloning theorem minutephysics"
   - Why quantum states can't be copied

### Cryptography Deep Dive
9. **"AES Animation" - Christof Paar** (12 min)
   - https://www.youtube.com/watch?v=O4xNJsjtN6E
   - How AES-256-GCM works (our L2 encryption)

10. **"One-Time Pad Explained" - Steve Mould** (8 min)
    - Search: "one time pad steve mould"
    - Why OTP is mathematically unbreakable (our L3 encryption)

11. **"HKDF Explained" - IETF RFC 5869** (text)
    - https://datatracker.ietf.org/doc/html/rfc5869
    - How we derive AES keys from QKD keys

### Real-World QKD
12. **"China's 2000km Quantum Network" - Science** (10 min)
    - Search: "Micius satellite quantum key distribution"
    - Real QKD deployment - shows this is real technology

13. **"ID Quantique - Quantum-Safe Security"** (8 min)
    - https://www.youtube.com/watch?v=RiItzFTZbSg
    - Commercial QKD systems

---

## Tier 3: JURY KILLERS (Advanced - Know These for Tough Questions)

14. **"Shor-Preskill Proof" - Overview**
    - Search: "Shor Preskill BB84 security proof explained"
    - This is where the 11% QBER threshold comes from

15. **"Privacy Amplification" - Crypto Wiki**
    - Search: "privacy amplification cryptography explained"
    - How you go from a partially-secret key to a fully-secret one

16. **"Side-Channel Attacks on QKD"**
    - Search: "QKD side channel attacks photon number splitting"
    - Know the weaknesses - shows you understand limitations

17. **"ETSI GS QKD 014" Standard**
    - https://www.etsi.org/deliver/etsi_gr/QKD/001_099/014/
    - Industry standard for QKD interfaces (mention this to show industry awareness)

---

## Quick Reference: What to Watch Per Topic

| If asked about... | Watch video # |
|---|---|
| "What is QKD?" | #1, #4 |
| "How does BB84 work?" | #2, #3 |
| "Why is RSA broken?" | #5 |
| "What about quantum computers?" | #5, #6 |
| "How does AES work?" | #9 |
| "Why is OTP special?" | #10 |
| "Is QKD real?" | #12, #13 |
| "What about post-quantum crypto?" | #6 |
| "What is the 11% threshold?" | #14 |
| "What are the weaknesses?" | #17 |

---

## Reading Resources (for deep study)

- **"Quantum Cryptography" by Nicolas Gisin** - The definitive book on QKD
- **NIST Post-Quantum Cryptography** - https://csrc.nist.gov/projects/post-quantum-cryptography
- **ETSI QKD Standards** - https://www.etsi.org/technologies/quantum-key-distribution
- **Our project code** - Read `encryption_service.py` and `mock_key_manager.py` to understand implementation details
