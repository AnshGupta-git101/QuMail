# Jury Questions & Answers

Every question below has been seen at SIH or similar hackathons. Memorize the answers in bold.

---

## Category 1: Project Understanding

### Q: "Explain your project in one sentence."
**A:** "QuMail is a quantum-secured email platform that uses BB84 Quantum Key Distribution to create eavesdropper-detectable encryption, offering three security levels from classical TLS to information-theoretically secure one-time-pad."

---

### Q: "What problem does this solve?"
**A:** "Current email encryption (RSA, ECC) relies on mathematical problems being hard to solve. Quantum computers will break these within 10-15 years. QuMail uses physics-based security instead of math-based security, making it immune to quantum attacks."

---

### Q: "Who is the target user?"
**A:** "Government agencies, defense organizations, financial institutions, healthcare providers - anyone handling sensitive communications that need to remain secure for decades. A medical record sent today must not be decryptable in 2040 when quantum computers are mature."

---

### Q: "Why should I use this instead of ProtonMail or Signal?"
**A:** "ProtonMail and Signal use post-quantum algorithms (math-based). QuMail uses quantum key distribution (physics-based). The difference is: PQC security depends on algorithms being hard to break. QKD security depends on laws of physics being correct. We're not competing with them - we're offering a complementary layer. Ideally, you'd use both."

---

## Category 2: Technical Depth

### Q: "How does BB84 actually work?"
**A:** "Alice sends photons to Bob, each polarized in a random basis - either rectilinear (+) or diagonal (x). Bob measures with random bases. They publicly compare bases (not values), keeping only matching results. This gives them a shared secret key. If Eve intercepts any photon, she must guess the basis. Wrong guesses introduce ~25% error rate on affected bits. We monitor QBER and abort above 11%."

---

### Q: "Why is 11% the threshold?"
**A:** "The Shor-Preskill security proof (2000) mathematically proves that below 11% QBER, privacy amplification can distill a secure key from a partially-corrupt one. Above 11%, Eve has gained too much information about the key - no amount of post-processing can recover security. This is not our invention - it's established cryptographic theory."

---

### Q: "Your QKD is simulated. Isn't that a toy?"
**A:** "The QKD is simulated using `os.urandom` to model quantum random number generation. But our encryption is real production-grade: AES-256-GCM with HKDF-SHA256 key derivation for Level 2, and XOR one-time-pad for Level 3. The simulation lets us demonstrate the full QKD workflow without requiring a $100K+ QKD hardware setup. When deployed with real hardware (ID Quantique, Toshiba), the encryption layer works unchanged because we follow ETSI GS QKD 014 standards."

---

### Q: "Explain the difference between L2 and L3."
**A:** "L2 uses AES-256-GCM: fast, handles any message length, provides authenticated encryption. Security depends on AES being computationally hard to break - which it is, even for quantum computers (Grover's algorithm only halves the key strength, still 128-bit security). L3 uses one-time-pad XOR: mathematically unbreakable regardless of computing power. The trade-off: the key must be the same length as the message, and each key is used only once. We limit L3 to 1024 bytes per email."

---

### Q: "What is HKDF and why do you need it?"
**A:** "QKD produces raw key material (1024 bytes). But AES-256 needs exactly 32 bytes. HKDF-SHA256 is a standard key derivation function (RFC 5869) that securely stretches or compresses key material. It uses sender/receiver-specific info strings for domain separation - meaning Alice's key derivation produces different AES keys than Bob's, even from the same QKD key pool."

---

### Q: "How do you handle key lifecycle?"
**A:** "Four states: available -> reserved -> consumed. When Alice sends an email, a key is reserved (no one else can touch it). After successful SMTP delivery, the key is consumed (marked as used). If the send fails at any point, the key is released back to available. This commit-after-success pattern ensures zero key waste - critical because real QKD keys are expensive to produce."

---

### Q: "What about attachments?"
**A:** "For L2/L3, attachments are serialized into the encrypted JSON payload as base64. The entire payload (body + attachments) is encrypted as one unit. For L1, attachments are sent as standard MIME parts through SMTP."

---

## Category 3: Quantum Physics

### Q: "Explain the no-cloning theorem."
**A:** "The no-cloning theorem (Wootters and Zurek, 1982) states that an unknown quantum state cannot be perfectly copied. This is fundamental to QKD security: Eve cannot clone a photon, measure the clone, and send the original. She MUST interact with the actual photon, which disturbs it and introduces detectable errors."

---

### Q: "What happens if someone builds a quantum computer?"
**A:** "A quantum computer running Shor's algorithm can break RSA and ECC (our L1). Grover's algorithm weakens AES-128 to 64-bit security, but AES-256 still has 128-bit security against quantum attacks - considered safe. Our L2 (AES-256-GCM) is quantum-resistant. Our L3 (OTP-XOR) is information-theoretically secure - unbreakable regardless of computing power."

---

### Q: "Is QKD commercially deployed?"
**A:** "Yes. ID Quantique (Geneva) sells QKD systems to banks and governments. Toshiba demonstrated 600km QKD over fiber. China's Micius satellite performs intercontinental QKD. South Korea and Japan have national QKD networks. The European Quantum Communication Infrastructure (EuroQCI) is building a pan-European QKD network. This is production technology, not science fiction."

---

## Category 4: Scalability & Impact

### Q: "How does this scale?"
**A:** "Our architecture is microservices-ready. The Key Manager is a standalone service that can be swapped with real QKD hardware APIs. The email service uses standard SMTP/IMAP. The frontend is a React SPA deployable anywhere. For enterprise scale, you'd deploy with a real QKD network (like ID Quantique's Clavis) and replicate the FastAPI backend across regions."

---

### Q: "What's the cost?"
**A:** "Our software stack is open-source (FastAPI, SQLite, React). The cost is in QKD hardware: ID Quantique's systems cost $50K-$200K per node. But compare this to the cost of a data breach: average cost is $4.45 million (IBM 2023). For government and financial institutions, QKD pays for itself by preventing a single breach."

---

### Q: "How is this different from post-quantum cryptography?"
**A:** "PQC (ML-KEM, ML-DSA) replaces RSA/ECC with quantum-resistant math. QKD uses quantum physics for key distribution. They solve different problems: PQC protects data at rest and in transit against quantum computers. QKD provides detectable eavesdropping and information-theoretic security. The future is hybrid: use both PQC and QKD together."

---

### Q: "What's your roadmap?"
**A:** "Phase 1 (current): QKD simulation with real encryption - complete. Phase 2: Post-quantum hybrid mode combining ML-KEM with QKD for defense-in-depth. Phase 3: Multi-hop quantum network supporting relay nodes. Phase 4: Integration with real QKD hardware via ETSI QKD 014 API. Phase 5: India Quantum Mission alignment - contribute to national quantum internet infrastructure."

---

## Category 5: Weaknesses & Limitations

### Q: "What are the weaknesses?"
**A:** "Three honest limitations:
1. Our QKD is simulated. Real deployment needs fiber optic infrastructure.
2. OTP-XOR (L3) is limited to 1024 bytes per email due to key size constraints.
3. Key generation rate in simulation is fast; real QKD generates ~100 kbps to 1 Mbps.
We've addressed these by designing for ETSI standards compatibility and clearly documenting the simulation boundary."

---

### Q: "Isn't this just a demo?"
**A:** "It's a working prototype that demonstrates real encryption with simulated key distribution. The encryption layer (AES-256-GCM, HKDF, OTP-XOR) is production-grade. The QKD layer follows industry standards (ETSI GS QKD 014). The gap between simulation and deployment is the QKD hardware - which is commercially available and costs $50K-$200K per node. Our software is ready for that integration."

---

### Q: "What about side-channel attacks?"
**A:** "Great question. Real QKD systems have side-channel vulnerabilities (photon number splitting attacks, detector blinding). These are hardware-level attacks that our simulation doesn't model. In production, you'd use decoy-state protocols and measurement-device-independent QKD to mitigate these. Our architecture supports these upgrades because the QKD layer is pluggable."

---

## Category 6: SIH-Specific

### Q: "Why did you choose this problem statement?"
**A:** "India's National Quantum Mission allocated 6000 crores for quantum technology. The government needs quantum-secure communication infrastructure. Our project directly supports this mission by demonstrating a working quantum email system that's compatible with India's planned quantum network."

---

### Q: "What did you learn?"
**A:** "Three things: (1) Quantum cryptography is not just physics - it's an engineering challenge. Mapping BB84 to email required solving key lifecycle, envelope design, and graceful degradation. (2) Security proofs are not just theory - the 11% QBER threshold directly dictated our implementation. (3) Presentation matters as much as code - explaining quantum concepts to non-physicists is a skill."

---

### Q: "What would you do differently?"
**A:** "We'd integrate real QKD hardware from day one instead of simulating. We'd also add a key rotation mechanism for long-running email threads, and implement the decoy-state protocol for photon number splitting attack mitigation."

---

### Q: "How does this align with Digital India / Atmanirbhar Bharat?"
**A:** "India imports all its cybersecurity infrastructure. By building quantum-secure communication on open-source stacks (FastAPI, React, SQLite) with ETSI-compatible APIs, we're creating a path for domestic QKD integration. When India's quantum network is operational, systems like QuMail can plug directly in - no foreign vendor lock-in."

---

## Quick Reference: 30-Second Answers

| Question | 30-Second Answer |
|----------|-----------------|
| What is this? | "Quantum-secured email using BB84 QKD" |
| Why quantum? | "RSA breaks with quantum computers; physics doesn't" |
| Is QKD real? | "Yes, deployed by banks and governments worldwide" |
| What's new? | "First email combining QKD simulation with real AES/OTP encryption" |
| Scalability? | "ETSI-compatible API, ready for real QKD hardware" |
| Impact? | "Supports India's 6000 crore National Quantum Mission" |
| Limitation? | "QKD is simulated; real deployment needs fiber infrastructure" |
| vs PQC? | "Complementary: PQC = math, QKD = physics. Use both" |
