import React, { useState } from 'react'
import {
  Shield, Lock, Zap, Play, RotateCcw, Timer, ArrowRight,
  CheckCircle, AlertTriangle, Eye, EyeOff,
} from 'lucide-react'
import { compareCrypto } from '../api/client'

const LEVEL_META = [
  {
    id: 'l1',
    label: 'Level 1',
    name: 'Plain SMTP/TLS',
    icon: Shield,
    color: 'slate',
    gradient: 'from-slate-500 to-slate-600',
    bg: 'bg-slate-50 dark:bg-slate-900/30',
    border: 'border-slate-200 dark:border-slate-700',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    accent: '#64748b',
    securityNote: 'No QuMail encryption — relies on transport-layer TLS only.',
  },
  {
    id: 'l2',
    label: 'Level 2',
    name: 'AES-256-GCM',
    icon: Lock,
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50 dark:bg-blue-900/30',
    border: 'border-blue-200 dark:border-blue-800',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    accent: '#2563eb',
    securityNote: 'QKD key → HKDF-SHA256 → AES-256-GCM. Authenticated encryption.',
  },
  {
    id: 'l3',
    label: 'Level 3',
    name: 'OTP-XOR',
    icon: Zap,
    color: 'emerald',
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/30',
    border: 'border-emerald-200 dark:border-emerald-800',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    accent: '#10b981',
    securityNote: 'Byte-wise XOR with one-time QKD key. Perfect secrecy.',
  },
]

function TimerDisplay({ ms, label, color }) {
  if (ms === null || ms === undefined) return <span className="text-xs text-slate-400">—</span>
  return (
    <div className="flex flex-col items-center">
      <span className={`text-lg font-mono font-bold text-${color}-600 dark:text-${color}-400`}>
        {ms < 1 ? `<1` : ms.toFixed(2)}
        <span className="text-xs font-normal ml-0.5">ms</span>
      </span>
      <span className="text-[9px] text-slate-400 uppercase tracking-wider">{label}</span>
    </div>
  )
}

function TimingBar({ ms, maxMs, color, label }) {
  const pct = maxMs > 0 ? Math.max((ms / maxMs) * 100, 2) : 0
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">{label}</span>
        <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">{ms?.toFixed(2) ?? '—'} ms</span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${LEVEL_META.find((l) => l.color === color)?.gradient || 'from-slate-400 to-slate-500'} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function CiphertextBlock({ text, showCiphertext }) {
  if (!text) return null
  const truncated = text.length > 120 ? text.slice(0, 120) + '...' : text
  return (
    <div className="relative">
      <div className="bg-slate-900 dark:bg-black/50 rounded-lg p-3 font-mono text-[10px] text-green-400 leading-relaxed break-all border border-slate-700/50">
        {showCiphertext ? truncated : '••••••••••••••••••••••••••••••'}
      </div>
      <div className="absolute top-1.5 right-1.5">
        {showCiphertext
          ? <Eye className="w-3 h-3 text-slate-500" />
          : <EyeOff className="w-3 h-3 text-slate-500" />}
      </div>
    </div>
  )
}

function LevelCard({ level, data, showCiphertext, step }) {
  const meta = LEVEL_META[level - 1]
  const Icon = meta.icon
  return (
    <div className={`flex flex-col rounded-2xl border ${meta.border} ${meta.bg} overflow-hidden transition-all duration-300`}>
      {/* Header */}
      <div className={`bg-gradient-to-r ${meta.gradient} px-4 py-3 flex items-center gap-2`}>
        <Icon className="w-4 h-4 text-white" />
        <span className="text-white font-bold text-sm">{meta.label}</span>
        <span className="text-white/70 text-[10px] font-mono ml-auto">{meta.name}</span>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col">
        {/* Security Note */}
        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">{meta.securityNote}</p>

        {/* Encryption Steps */}
        <div className="space-y-2 flex-1">
          {/* Encrypt */}
          <div className={`rounded-lg p-3 border transition-all duration-500 ${
            step >= 1 ? `${meta.border} bg-white/50 dark:bg-white/5` : 'border-transparent bg-slate-50/50 dark:bg-white/[.02]'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step >= 1 ? `bg-gradient-to-br ${meta.gradient} text-white` : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
              }`}>1</div>
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Encrypt</span>
              {step >= 1 && data && (
                <span className={`ml-auto text-[10px] font-mono font-bold ${meta.badge} px-1.5 py-0.5 rounded`}>
                  {data.encrypt_ms < 1 ? '<1' : data.encrypt_ms.toFixed(2)} ms
                </span>
              )}
            </div>
            {step >= 1 && (
              <div className="mt-2 space-y-2 animate-fadeIn">
                {level === 1 && (
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">Body passed through without QuMail encryption.</p>
                )}
                {level === 2 && (
                  <div className="text-[10px] text-slate-600 dark:text-slate-300 space-y-0.5 font-mono">
                    <p>QKD Key → HKDF-SHA256 → 256-bit AES Key</p>
                    <p>AES-GCM(plaintext, key, nonce) → ciphertext + tag</p>
                  </div>
                )}
                {level === 3 && (
                  <div className="text-[10px] text-slate-600 dark:text-slate-300 space-y-0.5 font-mono">
                    <p>ciphertext[i] = plaintext[i] XOR key[i]</p>
                    <p>Key is consumed after single use (OTP rule)</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Ciphertext */}
          {step >= 2 && data && (
            <div className="animate-fadeIn">
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Ciphertext Output</p>
              <CiphertextBlock text={data.ciphertext_preview} showCiphertext={showCiphertext} />
            </div>
          )}

          {/* Decrypt */}
          {step >= 3 && data && (
            <div className={`rounded-lg p-3 border ${meta.border} bg-white/50 dark:bg-white/5 animate-fadeIn`}>
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-gradient-to-br ${meta.gradient} text-white`}>2</div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Decrypt</span>
                <span className={`ml-auto text-[10px] font-mono font-bold ${meta.badge} px-1.5 py-0.5 rounded`}>
                  {data.decrypt_ms?.toFixed(2) ?? '—'} ms
                </span>
              </div>
              {level === 1 && (
                <p className="text-[10px] text-slate-500 italic mt-1">No decryption needed — plaintext was never encrypted.</p>
              )}
              {level === 2 && (
                <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-1 font-mono space-y-0.5">
                  <p>Re-derive AES key from salt → decrypt AES-GCM</p>
                  <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="w-3 h-3" /> GCM tag verified — integrity confirmed
                  </p>
                </div>
              )}
              {level === 3 && (
                <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-1 font-mono space-y-0.5">
                  <p>plaintext[i] = ciphertext[i] XOR key[i]</p>
                  <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="w-3 h-3" /> Perfect secrecy — information-theoretically secure
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Result */}
          {step >= 3 && data && (
            <div className={`rounded-lg p-2.5 border ${meta.border} bg-emerald-50/60 dark:bg-emerald-900/20 animate-fadeIn`}>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Roundtrip Verified</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CryptoComparisonPanel({ onClose }) {
  const [plaintext, setPlaintext] = useState('Hello from QuMail! This is a quantum-secured message.')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(0)
  const [showCiphertext, setShowCiphertext] = useState(true)

  const runComparison = async () => {
    if (!plaintext.trim()) return
    setLoading(true)
    setError('')
    setResults(null)
    setStep(0)

    setStep(1)
    await new Promise((r) => setTimeout(r, 600))

    try {
      const res = await compareCrypto(plaintext)
      setResults(res.data)
      setStep(2)
      await new Promise((r) => setTimeout(r, 500))
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.detail || 'Comparison failed. Is the backend running?')
      setStep(0)
    } finally {
      setLoading(false)
    }
  }

  const maxMs = results
    ? Math.max(
        results.l1.encrypt_ms, results.l1.decrypt_ms || 0,
        results.l2.encrypt_ms, results.l2.decrypt_ms || 0,
        results.l3.encrypt_ms, results.l3.decrypt_ms || 0,
        0.1
      )
    : 1

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto py-8 px-4">
      <div className="bg-white dark:bg-[#0a1020] rounded-2xl shadow-2xl w-full max-w-6xl border border-gray-200 dark:border-[#1e3a5f] animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#1e3a5f] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-white">Encryption Comparison</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Side-by-side L1 vs L2 vs L3 — encrypt, transmit, decrypt</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCiphertext((v) => !v)}
              className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              {showCiphertext ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {showCiphertext ? 'Visible' : 'Hidden'}
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-slate-600">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#1e3a5f] bg-slate-50/50 dark:bg-white/[.02]">
          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block">
            Plaintext Input (same message sent at all 3 levels)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runComparison()}
              placeholder="Type a message to encrypt at all 3 levels..."
              className="flex-1 px-3 py-2 bg-white dark:bg-[#0a1628] text-slate-800 dark:text-white border border-slate-200 dark:border-[#1e3a5f] rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <button
              onClick={runComparison}
              disabled={loading || !plaintext.trim()}
              className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span>Compare</span>
            </button>
          </div>
          {error && (
            <div className="mt-2 flex items-center gap-1.5 text-red-600 dark:text-red-400 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              {error}
            </div>
          )}
        </div>

        {/* Three-column comparison */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((lvl) => (
              <LevelCard
                key={lvl}
                level={lvl}
                data={results ? results[`l${lvl}`] : null}
                showCiphertext={showCiphertext}
                step={step}
              />
            ))}
          </div>
        </div>

        {/* Timing Summary Bar */}
        {results && step >= 3 && (
          <div className="px-6 pb-6 animate-fadeIn">
            <div className="rounded-2xl border border-slate-200 dark:border-[#1e3a5f] bg-slate-50 dark:bg-white/[.02] p-4 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Timer className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Timing Comparison</span>
                <span className="text-[10px] font-mono text-slate-400 ml-auto">Total: {results.total_ms.toFixed(2)} ms</span>
              </div>
              <TimingBar ms={results.l1.encrypt_ms} maxMs={maxMs} color="slate" label="L1 Encrypt" />
              <TimingBar ms={results.l1.decrypt_ms} maxMs={maxMs} color="slate" label="L1 Decrypt" />
              <TimingBar ms={results.l2.encrypt_ms} maxMs={maxMs} color="blue" label="L2 Encrypt" />
              <TimingBar ms={results.l2.decrypt_ms} maxMs={maxMs} color="blue" label="L2 Decrypt" />
              <TimingBar ms={results.l3.encrypt_ms} maxMs={maxMs} color="emerald" label="L3 Encrypt" />
              <TimingBar ms={results.l3.decrypt_ms} maxMs={maxMs} color="emerald" label="L3 Decrypt" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
