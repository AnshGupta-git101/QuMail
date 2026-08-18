import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const checkHealth = () => client.get('/api/health')

export const connectAuth = (email, appPassword) =>
  client.post('/api/auth/connect', { email, app_password: appPassword })

export const logoutAuth = (sessionToken) =>
  client.post('/api/auth/logout', { session_token: sessionToken })

export const fetchInbox = (sessionToken, limit = 20) =>
  client.get('/api/emails/inbox', { params: { session_token: sessionToken, limit } })

export const sendEmail = (sessionToken, recipient, subject, body, securityLevel = 1, isHtml = false) =>
  client.post('/api/emails/send', {
    session_token: sessionToken,
    recipient,
    subject,
    body,
    security_level: securityLevel,
    is_html: isHtml,
  })

export const getKMStatus = (ownerId, peerId) =>
  client.get('/api/km/status', { params: { owner_id: ownerId, peer_id: peerId } })

export const generateDemoKeyBank = (ownerId, peerId, count = 100, keySizeBytes = 1024) =>
  client.post('/api/km/demo/generate-bank', {
    owner_id: ownerId,
    peer_id: peerId,
    count,
    key_size_bytes: keySizeBytes,
  })

export const getDemoToken = (email) =>
  client.post('/api/auth/demo-token', { email, app_password: 'demo-app-password' })

export const compareCrypto = (plaintext, sender = 'alice@example.com', recipient = 'bob@example.com') =>
  client.post('/api/crypto/compare', { plaintext, sender, recipient })

export const simulateEavesdrop = (partyA = 'alice@example.com', partyB = 'bob@example.com', percentage = 0.4) =>
  client.post('/api/km/demo/simulate-eavesdrop', { party_a: partyA, party_b: partyB, percentage })

export const restoreKeys = (partyA = 'alice@example.com', partyB = 'bob@example.com') =>
  client.post('/api/km/demo/restore-keys', { party_a: partyA, party_b: partyB })

export const getQBERStats = (ownerId = 'alice@example.com', peerId = 'bob@example.com') =>
  client.get('/api/km/qber', { params: { owner_id: ownerId, peer_id: peerId } })


export default client
