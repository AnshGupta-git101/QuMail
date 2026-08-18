# QuMail - Quantum Secure Email Client
## Project Requirements Document (PRD)

---

## 1. What to Build

QuMail is a **quantum-secure email client web application** that integrates simulated Quantum Key Distribution (QKD) with existing email protocols (SMTP/IMAP) to enhance email security while maintaining compatibility with Gmail, Yahoo Mail, and other providers.

### Core Problem
- Conventional email encryption (TLS, PGP) is vulnerable to quantum computing attacks
- Post-quantum era requires quantum-resistant encryption mechanisms
- Need to demonstrate QKD integration with existing email infrastructure

### Solution
Build a React + FastAPI web app that:
- Fetches quantum keys from a simulated Key Manager (KM)
- Offers 3 security levels for email encryption
- Sends/receives emails via standard SMTP/IMAP protocols
- Provides modern, Outlook-like user interface

---

## 2. Target Users

### Primary Users
- **Hackathon Judges**: Evaluate quantum security implementation
- **Security Researchers**: Test QKD integration feasibility
- **Enterprise Users** (future): Organizations requiring post-quantum email security

### User Personas
1. **Alice (Sender)**: Wants to send encrypted emails with quantum security
2. **Bob (Receiver)**: Needs to decrypt and read quantum-secured emails
3. **Admin**: Manages quantum key bank and user access

---

## 3. Features

### Current Features (MVP - 5 Days)
- ✅ User authentication (Gmail login)
- ✅ Email composition with quantum encryption
- ✅ 3-level security configuration:
  - **Level 1**: No quantum security (standard email)
  - **Level 2**: Quantum-aided AES-256 (quantum key seeds AES)
  - **Level 3**: One-Time Pad (XOR with quantum key - perfect secrecy)
- ✅ Email inbox with decryption
- ✅ Quantum Key Manager (simulated BB84 protocol)
- ✅ Key bank of 100 keys × 1KB each
- ✅ Modern React UI with Tailwind CSS
- ✅ FastAPI backend with auto-generated Swagger docs
- ✅ SQLite database for key storage

### Future Features (Post-Hackathon)
- 🔄 Attachment encryption/decryption
- 🔄 Real-time quantum key synchronization between users
- 🔄 ETSI QKD 014 REST API integration (production KM)
- 🔄 End-to-end encryption with key exchange protocol
- 🔄 Multi-user support with individual key banks
- 🔄 Email folders (Sent, Drafts, Trash, Starred)
- 🔄 Contact management
- 🔄 Search functionality
- 🔄 Email notifications
- 🔄 OAuth2 authentication (instead of app passwords)
- 🔄 Support for multiple email providers (Yahoo, Outlook)
- 🔄 Mobile-responsive design
- 🔄 Dark mode
- 🔄 Email threading/conversations
- 🔄 PGP fallback for non-quantum users
- 🔄 Key rotation and management dashboard
- 🔄 Audit logs for compliance
- 🔄 Integration with real QKD hardware (ISRO, Toshiba QKD systems)

---

## 4. Success Metrics

### Functional Requirements
- User can login with Gmail credentials
- User can compose and send encrypted email
- User can receive and decrypt emails
- Security level selector works (1/2/3)
- Quantum keys are generated and stored correctly
- Encryption/decryption is accurate (no data loss)

### Non-Functional Requirements
- Response time < 2 seconds for all operations
- No memory leaks in React components
- Backend handles concurrent requests
- Code is modular and well-documented
- Application runs on Windows 10/11

---

## 5. Assumptions & Constraints

### Assumptions
- Users have Gmail accounts with App Passwords enabled
- Quantum keys are pre-shared between sender/receiver (simulated QKD)
- Key Manager is trusted and secure
- Internet connection is available for SMTP/IMAP

### Constraints
- 5-day development timeline
- Simulated QKD (no real quantum hardware)
- Single-user prototype (no multi-user key exchange)
- Gmail-only support for MVP
- No attachment encryption in MVP

---

**Document Version**: 1.0  
**Last Updated**: 2026-08-15  
**Status**: Approved for Development
