# QuMail — Backup Demo Video Script

A 90-second backup screen capture in case live demos fail. Record with any free tool
(Windows: Win+G Xbox Game Bar / OBS). Keep the audio track optional — narration below.

**Runtime target: ~90 seconds.**

| # | Shot | Screen | Narration |
|---|------|--------|-----------|
| 1 | 0:00–0:08 | Login page → click "Try the Visual QKD (BB84) Demo" | "QuMail combines email with quantum key distribution. Here's the core idea." |
| 2 | 0:08–0:28 | QKD Demo: Run Key Exchange (12 bits) → then toggle Eve → run again | "Alice sends photons; Bob measures; they sift matching bases into a key. Add an eavesdropper and BB84 detects the ~25% error rate — key discarded." |
| 3 | 0:28–0:34 | Back to Mailbox → Connect Alice | "Now the real flow. Connecting as Alice." |
| 4 | 0:34–0:48 | Compose → L3 One-Time Pad → Send → Sent Items → Hacker's View | "A Level 3 message uses a one-time pad. This is the actual ciphertext on the wire — no key, no plaintext." |
| 5 | 0:48–0:58 | Logout → Connect Bob → open the message | "As Bob, the key bank decrypts and verifies the message instantly." |
| 6 | 0:58–1:08 | Manage Key Bank → show Consumed counter | "Keys are single-use — the telemetry proves the key was consumed." |
| 7 | 1:08–1:22 | Swagger docs `/docs` (optional) + inbox refresh | "Every operation is a clean, documented REST API — 31 automated tests back it up." |
| 8 | 1:22–1:30 | Full screen, logo/title | "QuMail — quantum-secure email today." |

## Recording Checklist

- [ ] 1920×1080, clean desktop (hide bookmarks bar, notifications)
- [ ] Both servers running *before* recording
- [ ] Fresh SQLite DB so the Consumed counter starts at 0 (set `DATABASE_PATH` to a temp file)
- [ ] Backend console NOT visible on screen (or minimize)
- [ ] Save as MP4; name: `qumail-demo-video-v1.mp4` in project root
- [ ] Upload a copy to a private Drive/YouTube "unlisted" link as backup

## Offline Fallback

If Gmail/network fails: the **QKD Demo page works fully offline**. Skip shots 3–6
and extend shots 1–2 with all three key lengths (8/12/16) and Eve on/off.
