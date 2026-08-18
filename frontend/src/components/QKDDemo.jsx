import React, { useState, useRef, useEffect } from 'react'
import {
  ArrowLeft,
  Zap,
  Key,
  Eye,
  EyeOff,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Atom,
  Radio,
  Binary,
  Lock,
  AlertCircle,
  HelpCircle,
  BookOpen,
} from 'lucide-react'
import QubitExplainer from './QubitExplainer'

const PHOTON_MS = 900
const STAGGER_MS = 230

const basisSymbol = (b) => (b === 0 ? '\u2295' : '\u2297') // plus / times basis
const basisName = (b) => (b === 0 ? 'Rectilinear' : 'Diagonal')

function randomBits(n) {
  return Array.from({ length: n }, () => Math.round(Math.random()))
}

// Simulate a BB84 run. With an eavesdropper, Bob's measurement matches
// Alice's bit for ~75% of the sifted positions (intercept-and-resend).
function generateData(n, withEve) {
  const aliceBits = randomBits(n)
  const aliceBases = randomBits(n)
  const bobBases = randomBits(n)

  const results = []
  for (let i = 0; i < n; i++) {
    let receivedBit = aliceBits[i]
    let bobBasis = bobBases[i]

    if (withEve) {
      const eveBasis = Math.round(Math.random())
      let eveBit = aliceBits[i]
      if (eveBasis !== aliceBases[i]) eveBit = Math.round(Math.random())
      receivedBit = eveBit
      bobBasis = bobBases[i]
      if (bobBasis !== eveBasis) receivedBit = Math.round(Math.random())
    } else {
      if (bobBasis !== aliceBases[i]) receivedBit = Math.round(Math.random())
    }

    results.push(receivedBit)
  }

  const matching = []
  const mismatches = []
  for (let i = 0; i < n; i++) {
    if (aliceBases[i] === bobBases[i]) {
      matching.push(i)
      if (results[i] !== aliceBits[i]) mismatches.push(i)
    }
  }

  const keyBits = matching.map((i) => aliceBits[i])
  const errorRate = matching.length > 0 ? mismatches.length / matching.length : 0

  // Pad to a full byte and render as hex
  let hex = '—'
  if (keyBits.length > 0) {
    const padded = [...keyBits]
    while (padded.length % 8 !== 0) padded.push(0)
    let out = ''
    for (let b = 0; b < padded.length; b += 8) {
      out += ((padded[b] << 7) |
        (padded[b + 1] << 6) |
        (padded[b + 2] << 5) |
        (padded[b + 3] << 4) |
        (padded[b + 4] << 3) |
        (padded[b + 5] << 2) |
        (padded[b + 6] << 1) |
        padded[b + 7]).toString(16).padStart(2, '0')
    }
    hex = out.toUpperCase()
  }

  return {
    n,
    aliceBits,
    aliceBases,
    bobBases,
    results,
    matching,
    mismatches,
    keyBits,
    errorRate,
    hex,
  }
}

export default function QKDDemo({ onBack }) {
  const [n, setN] = useState(12)
  const [withEve, setWithEve] = useState(false)
  const [phase, setPhase] = useState('idle')
  const [data, setData] = useState(null)
  const [showQubitLearn, setShowQubitLearn] = useState(false)

  const timersRef = useRef([])
  const runIdRef = useRef(0)

  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  const schedule = (fn, ms) => {
    timersRef.current.push(setTimeout(fn, ms))
  }

  const runExchange = () => {
    clearTimers()
    runIdRef.current += 1
    const runId = runIdRef.current
    setData(generateData(n, withEve))
    setPhase('prepare')

    const transmitStart = 1200
    const transmitDuration = n * STAGGER_MS + PHOTON_MS + 400

    schedule(() => runId === runIdRef.current && setPhase('transmit'), transmitStart)
    schedule(() => runId === runIdRef.current && setPhase('measure'), transmitStart + transmitDuration)
    schedule(() => runId === runIdRef.current && setPhase('sift'), transmitStart + transmitDuration + 900)
    schedule(() => runId === runIdRef.current && setPhase('done'), transmitStart + transmitDuration + 900 + 1300)
  }

  const reset = () => {
    clearTimers()
    runIdRef.current += 1
    setPhase('idle')
    setData(null)
  }

  const running = ['prepare', 'transmit', 'measure', 'sift'].includes(phase)
  const secure = phase === 'done' && data && data.errorRate === 0
  const compromised = phase === 'done' && data && data.errorRate > 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white flex flex-col select-none relative overflow-hidden">
      {/* Ambient floating orbs */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-purple-600/20 blur-3xl animate-float"></div>
      <div className="pointer-events-none absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>

      {/* Header */}
      <header className="relative z-10 px-5 md:px-8 py-4 flex items-center justify-between gap-4 border-b border-white/10">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-purple-200 hover:text-white transition font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Mailbox</span>
        </button>
        <div className="text-center">
          <h1 className="text-lg md:text-xl font-bold flex items-center justify-center gap-2">
            <Atom className="w-5 h-5 text-purple-400" />
            BB84 Quantum Key Distribution
          </h1>
          <p className="text-[11px] text-purple-300/80 font-mono">
            Visual Demonstration — How QuMail's simulated QKD keys are exchanged
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={() => setShowQubitLearn(true)}
            className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 transition font-medium"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Learn Qubits</span>
          </button>
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
            <Key className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-purple-200 font-mono">Protocol: BB84</span>
          </div>
        </div>
      </header>

      {showQubitLearn && <QubitExplainer onClose={() => setShowQubitLearn(false)} />}

      {/* Controls */}
      <div className="relative z-10 px-5 md:px-8 py-4 flex flex-wrap items-center gap-3 border-b border-white/10 bg-white/[0.03]">
        <button
          onClick={runExchange}
          disabled={running}
          className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-bold transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-purple-900/50 active:scale-[0.98]"
        >
          {running ? (
            <>
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>{phase === 'prepare' ? 'Preparing qubits...' : phase === 'transmit' ? 'Transmitting photons...' : phase === 'measure' ? 'Bob measuring...' : 'Sifting...'}</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>Run Key Exchange</span>
            </>
          )}
        </button>

        <button
          onClick={reset}
          disabled={phase === 'idle'}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 rounded-lg text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>

        <div className="flex-1" />

        {/* Key length selector */}
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg p-1">
          <span className="text-[11px] text-purple-300 pl-2 font-semibold uppercase tracking-wide">Key Bits</span>
          {[8, 12, 16].map((size) => (
            <button
              key={size}
              onClick={() => {
                reset()
                setN(size)
              }}
              disabled={running}
              className={`px-3 py-1 rounded-md text-xs font-bold transition disabled:opacity-40 ${
                n === size ? 'bg-purple-600 text-white' : 'text-purple-200 hover:bg-white/10'
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        {/* Eve toggle */}
        <button
          onClick={() => {
            reset()
            setWithEve((v) => !v)
          }}
          disabled={running}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition border disabled:opacity-40 ${
            withEve
              ? 'bg-red-500/20 border-red-400/60 text-red-200'
              : 'bg-white/5 border-white/10 text-purple-200 hover:bg-white/10'
          }`}
        >
          {withEve ? <Eye className="w-4 h-4 text-red-300" /> : <EyeOff className="w-4 h-4" />}
          <span>{withEve ? 'Eve: ACTIVE' : 'Add Eavesdropper (Eve)'}</span>
        </button>
      </div>

      {/* Stage */}
      <main className="relative z-10 flex-1 px-5 md:px-8 py-6 flex flex-col gap-6 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr_1fr] gap-4">
          {/* Alice */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col animate-fadeInUp">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-full bg-purple-600/30 border border-purple-400/50 flex items-center justify-center animate-glowPulse">
                <Atom className="w-5 h-5 text-purple-300" />
              </div>
              <div>
                <h2 className="font-bold text-sm">Alice</h2>
                <p className="text-[10px] text-purple-300/70">Sender · Random bits + random bases</p>
              </div>
            </div>
            {data ? (
              <div className="flex flex-wrap gap-1.5">
                {data.aliceBits.map((bit, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-center w-8 h-10 rounded-md bg-white/5 border border-white/10 animate-fadeIn"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <span className="font-mono font-bold text-sm">{bit}</span>
                    <span className="text-[9px] leading-none text-purple-300" title={basisName(data.aliceBases[i])}>
                      {basisSymbol(data.aliceBases[i])}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-purple-300/50 text-xs py-8 text-center leading-relaxed">
                Alice prepares random
                <br />
                qubits: bit (0/1) + basis ({'\u2295'} or {'\u2297'})
              </div>
            )}
          </div>

          {/* Quantum Channel */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-full bg-blue-600/30 border border-blue-400/50 flex items-center justify-center">
                <Radio className="w-5 h-5 text-blue-300" />
              </div>
              <div>
                <h2 className="font-bold text-sm">Quantum Optical Channel</h2>
                <p className="text-[10px] text-blue-300/70">Photons travel Alice → Bob</p>
              </div>
            </div>
            <div className="relative flex-1 min-h-[120px] bg-slate-900/60 rounded-xl border border-white/5 overflow-hidden">
              {/* dashed fiber line */}
              <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 border-t-2 border-dashed border-purple-500/30"></div>

              {/* Eve node */}
              {withEve && (
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
                  <div
                    className={`w-11 h-11 rounded-full bg-red-500/20 border-2 flex items-center justify-center ${
                      phase === 'transmit' ? 'border-red-400 animate-pulse' : 'border-red-400/60'
                    }`}
                  >
                    <Eye className="w-5 h-5 text-red-400" />
                  </div>
                  <span className="text-[10px] font-bold text-red-300 mt-1 bg-slate-900/80 px-1.5 rounded">
                    Eve · intercept-resend
                  </span>
                </div>
              )}

              {/* Photons */}
              {phase === 'transmit' &&
                data &&
                data.aliceBits.map((bit, i) => (
                  <div
                    key={i}
                    className="photon"
                    style={{
                      background: data.aliceBases[i] === 0 ? '#60a5fa' : '#c084fc',
                      boxShadow: `0 0 10px ${data.aliceBases[i] === 0 ? 'rgba(96,165,250,0.8)' : 'rgba(192,132,252,0.8)'}`,
                      animation: `photonFly ${PHOTON_MS}ms ease-in-out forwards`,
                      animationDelay: `${i * STAGGER_MS}ms`,
                    }}
                  ></div>
                ))}

              {phase === 'idle' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-blue-300/50 text-xs text-center leading-relaxed">
                  <Radio className="w-8 h-8 mb-1 opacity-40" />
                  Press
                  <span className="font-semibold text-purple-200"> Run Key Exchange </span>
                  to send photons
                </div>
              )}
            </div>
            <p className="mt-2 text-[10px] text-blue-300/50">
              Polarization basis: {'\u2295'} rectilinear · {'\u2297'} diagonal — a qubit measured in
              the wrong basis returns a random result.
            </p>
          </div>

          {/* Bob */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col animate-fadeInUp" style={{ animationDelay: '80ms' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600/30 border border-emerald-400/50 flex items-center justify-center animate-glowPulse">
                <Binary className="w-5 h-5 text-emerald-300" />
              </div>
              <div>
                <h2 className="font-bold text-sm">Bob</h2>
                <p className="text-[10px] text-emerald-300/70">Receiver · random measurement bases</p>
              </div>
            </div>
            {data && phase !== 'prepare' ? (
              <div className="flex flex-wrap gap-1.5">
                {data.results.map((bit, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-center w-8 h-10 rounded-md bg-white/5 border border-white/10"
                  >
                    <span className={`font-mono font-bold text-sm ${data.bobBases[i] === data.aliceBases[i] && (phase === 'sift' || phase === 'done') ? 'text-emerald-300' : ''}`}>
                      {bit}
                    </span>
                    <span className="text-[9px] leading-none text-emerald-300/70" title={basisName(data.bobBases[i])}>
                      {basisSymbol(data.bobBases[i])}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-emerald-300/50 text-xs py-8 text-center leading-relaxed">
                Bob measures each photon
                <br />
                in a randomly chosen basis
              </div>
            )}
          </div>
        </div>

        {/* Sifting Table */}
        {data && (phase === 'sift' || phase === 'done') && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 animate-fadeInUp overflow-x-auto">
            <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
              <Lock className="w-4 h-4 text-purple-400" />
              Step 3 — Basis Reconciliation (Public Channel)
            </h3>
            <div className="flex gap-1.5 min-w-max pb-1">
              {data.aliceBits.map((bit, i) => {
                const match = data.matching.includes(i)
                const mismatch = data.mismatches.includes(i)
                const reveal = phase === 'done' || match
                return (
                  <div
                    key={i}
                    className={`w-14 flex flex-col items-center gap-0.5 rounded-lg border p-1.5 ${
                      mismatch
                        ? 'bg-red-500/10 border-red-400/50'
                        : match
                          ? 'bg-emerald-500/10 border-emerald-400/40'
                          : 'bg-white/[0.03] border-white/10 opacity-50'
                    }`}
                  >
                    <span className="text-[9px] text-white/40">{i + 1}</span>
                    <span className="font-mono text-sm font-bold">
                      {reveal ? bit : '\u00b7'}
                    </span>
                    <span className="text-[9px] text-purple-300">{basisSymbol(data.aliceBases[i])}</span>
                    <span className="text-[9px] text-emerald-300/80">{basisSymbol(data.bobBases[i])}</span>
                    {mismatch ? (
                      <span className="text-[9px] font-bold text-red-300">ERR</span>
                    ) : match ? (
                      <span className="text-[9px] font-bold text-emerald-300">KEEP</span>
                    ) : (
                      <span className="text-[9px] text-white/30">DROP</span>
                    )}
                  </div>
                )
              })}
            </div>
            <p className="mt-2 text-[10px] text-white/50">
              Bob publicly announces his measurement bases; both sides keep only the positions where
              the bases match. Those bits become the raw shared key.
            </p>
          </div>
        )}

        {/* Result */}
        {phase === 'done' && data && (
          <div
            className={`rounded-2xl border p-5 animate-fadeInUp ${
              secure
                ? 'bg-emerald-500/10 border-emerald-400/40'
                : compromised
                  ? 'bg-red-500/10 border-red-400/50'
                  : 'bg-amber-500/10 border-amber-400/40'
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              {secure && <CheckCircle2 className="w-8 h-8 text-emerald-400" />}
              {compromised && <ShieldAlert className="w-8 h-8 text-red-400" />}
              {!secure && !compromised && <AlertCircle className="w-8 h-8 text-amber-400" />}
              <div>
                <h3 className="font-bold text-lg">
                  {secure && 'Secure Key Established'}
                  {compromised && 'Eavesdropper Detected — Key Discarded'}
                  {!secure && !compromised && 'No Errors Sampled Yet'}
                </h3>
                <p className="text-xs text-white/60">
                  {compromised
                    ? `BB84 detects Eve: measured error rate ${(data.errorRate * 100).toFixed(0)}% vs. expected 25% under intercept-resend.`
                    : secure
                      ? `Error rate 0% — no eavesdropper on the channel. The sifted key is safe to use.`
                      : 'Run a longer key to statistically reveal Eve with higher confidence.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-[10px] text-white/40 uppercase tracking-wide font-semibold">Photons sent</p>
                <p className="font-mono font-bold text-xl">{data.n}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-[10px] text-white/40 uppercase tracking-wide font-semibold">Sifted key bits</p>
                <p className="font-mono font-bold text-xl">{data.keyBits.length}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-[10px] text-white/40 uppercase tracking-wide font-semibold">Error rate</p>
                <p className={`font-mono font-bold text-xl ${compromised ? 'text-red-300' : 'text-emerald-300'}`}>
                  {(data.errorRate * 100).toFixed(0)}%
                </p>
              </div>
            </div>

            <div>
              <p className="text-[10px] text-white/40 uppercase tracking-wide font-semibold mb-1">Shared secret key</p>
              <div className="flex flex-wrap gap-1 mb-2">
                {data.keyBits.map((bit, i) => (
                  <span key={i} className="w-8 h-9 flex items-center justify-center rounded-md bg-white/5 border border-white/10 font-mono font-bold text-sm">
                    {bit}
                  </span>
                ))}
                {data.keyBits.length === 0 && (
                  <span className="text-xs text-white/40">No matching bases — run again.</span>
                )}
              </div>
              <div className="flex items-center gap-2 font-mono text-xs bg-slate-900/70 border border-white/10 rounded-lg px-3 py-2 text-purple-200 overflow-x-auto">
                <Key className="w-4 h-4 text-purple-400 flex-shrink-0" />
                <span>0x{data.hex}</span>
              </div>
            </div>
          </div>
        )}

        {/* Protocol explainer */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pb-4">
          {[
            { icon: Atom, title: '1. Prepare', text: 'Alice picks random bits and random bases, encoding each bit as a photon polarization.' },
            { icon: Radio, title: '2. Transmit', text: 'Photons cross the quantum optical channel to Bob. Eavesdropping disturbs them.' },
            { icon: Binary, title: '3. Measure & Sift', text: 'Bob measures in random bases, then both publish bases and keep matching bits.' },
            { icon: Lock, title: '4. Key & Eavesdrop Check', text: 'Mismatch rate ~0% proves secrecy; ~25% means an intruder — discard the key.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white/[0.04] border border-white/10 rounded-xl p-3 hover:bg-white/[0.07] transition">
              <Icon className="w-5 h-5 text-purple-400 mb-2" />
              <p className="font-semibold text-xs mb-1">{title}</p>
              <p className="text-[11px] text-white/50 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer hint */}
      <footer className="relative z-10 px-5 md:px-8 py-3 border-t border-white/10 text-[11px] text-purple-300/60 flex items-center gap-2 flex-wrap">
        <HelpCircle className="w-3.5 h-3.5" />
        <span>
          Simulation only — QuMail's real demo uses a paired SQLite Key Manager bank per user; this
          page visualizes the underlying BB84 concept. No photons are actually sent.
        </span>
      </footer>
    </div>
  )
}
