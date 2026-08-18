import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Atom, ArrowRight, CheckCircle2, XCircle, Eye, EyeOff,
  ChevronRight, ChevronDown, AlertTriangle, Zap, Key, Radio,
} from 'lucide-react'

const BASIS = { '+': 'Rectilinear (0/90)', 'x': 'Diagonal (45/135)' }
const BASIS_SYMBOLS = { '+': ['-', '|'], 'x': ['\\', '/'] }
const POLARIZATION = {
  '+': { 0: 'Horizontal (→)', 1: 'Vertical (↑)' },
  'x': { 0: 'Diagonal (↘)', 1: 'Diagonal (↗)' },
}

function randomBits(n) {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 2))
}
function randomBases(n) {
  return Array.from({ length: n }, () => (Math.random() < 0.5 ? '+' : 'x'))
}

const PHASES = [
  { id: 'prepare', label: '1. Photon Preparation', icon: Atom },
  { id: 'transmit', label: '2. Quantum Channel', icon: Radio },
  { id: 'measure', label: '3. Bob Measures', icon: Eye },
  { id: 'sift', label: '4. Basis Sifting', icon: ChevronRight },
  { id: 'qber', label: '5. QBER Estimation', icon: AlertTriangle },
  { id: 'privacy', label: '6. Privacy Amplification', icon: Key },
]

function PolarizationViz({ basis, bit, size = 32 }) {
  const angle = basis === '+' ? (bit === 0 ? 0 : 90) : (bit === 0 ? -45 : 45)
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.5"
        className="text-slate-200 dark:text-slate-700" />
      <line
        x1={16 - 10 * Math.cos((angle * Math.PI) / 180)}
        y1={16 + 10 * Math.sin((angle * Math.PI) / 180)}
        x2={16 + 10 * Math.cos((angle * Math.PI) / 180)}
        y2={16 - 10 * Math.sin((angle * Math.PI) / 180)}
        stroke={basis === '+' ? '#3b82f6' : '#a855f7'}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function phaseClass(phase, isActive, isComplete) {
  let base = 'rounded-xl border transition-all duration-300 '
  if (isActive) return base + 'border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-900/20 shadow-md shadow-blue-500/10'
  if (isComplete) return base + 'border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/30 dark:bg-emerald-900/10'
  return base + 'border-slate-200 dark:border-slate-700/50 bg-white/40 dark:bg-[#0f2137]/40'
}

function PhaseCard({ phase, isActive, isComplete, children }) {
  const Icon = phase.icon
  const headerBg = isActive ? 'bg-blue-100 dark:bg-blue-900/50' : isComplete ? 'bg-emerald-100 dark:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800'
  const iconColor = isActive ? 'text-blue-600 dark:text-blue-400' : isComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
  const labelColor = isActive ? 'text-blue-700 dark:text-blue-300' : isComplete ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-400'
  return (
    <div className={phaseClass(phase, isActive, isComplete)}>
      <div className="px-4 py-3 flex items-center gap-3">
        <div className={'p-1.5 rounded-lg ' + headerBg}>
          <Icon className={'w-4 h-4 ' + iconColor} />
        </div>
        <span className={'text-xs font-bold ' + labelColor}>
          {phase.label}
        </span>
        {isComplete && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 ml-auto" />}
        {isActive && <span className="ml-auto text-[9px] font-bold text-blue-500 animate-pulse">ACTIVE</span>}
      </div>
      {isActive && children && (
        <div className="px-4 pb-4 border-t border-blue-100 dark:border-blue-800/30 pt-3">
          {children}
        </div>
      )}
    </div>
  )
}

function basisBadgeClass(basis) {
  if (basis === '+') return 'px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
  return 'px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
}

function BitRow({ aliceBit, aliceBasis, bobBasis, bobBit, index, isKept, hasEve }) {
  const match = aliceBasis === bobBasis
  const correct = match && aliceBit === bobBit
  const rowClass = 'text-[10px] font-mono border-b border-slate-50 dark:border-slate-800/50' + (isKept ? ' bg-emerald-50/50 dark:bg-emerald-900/10' : '')
  const resultClass = correct ? 'font-bold text-emerald-600' : 'font-bold text-red-500'
  return (
    <tr className={rowClass}>
      <td className="px-2 py-1.5 text-slate-500">{String(index + 1).padStart(2, '0')}</td>
      <td className="px-2 py-1.5">
        <div className="flex items-center gap-1.5">
          <PolarizationViz basis={aliceBasis} bit={aliceBit} size={18} />
          <span className="text-blue-600 dark:text-blue-400">{aliceBit}</span>
        </div>
      </td>
      <td className="px-2 py-1.5">
        <span className={basisBadgeClass(aliceBasis)}>{aliceBasis}</span>
      </td>
      <td className="px-2 py-1.5">
        <span className={basisBadgeClass(bobBasis)}>{bobBasis}</span>
      </td>
      <td className="px-2 py-1.5">
        {match ? (
          <span className={resultClass}>
            {bobBit} {correct ? '\u2713' : '\u2717'}
          </span>
        ) : (
          <span className="text-slate-300 dark:text-slate-600">{'\u2014'}</span>
        )}
      </td>
      <td className="px-2 py-1.5">
        {match ? (
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">KEEP</span>
        ) : (
          <span className="text-red-400 dark:text-red-500 font-bold">DISCARD</span>
        )}
      </td>
      {hasEve && (
        <td className="px-2 py-1.5">
          {match && !correct && (
            <span className="text-red-500 text-[9px] font-bold">EVE ERR</span>
          )}
        </td>
      )}
    </tr>
  )
}

export default function BB84Trace({ nQubits = 16, eveEnabled = false }) {
  const [currentPhase, setCurrentPhase] = useState(0)
  const [simulation, setSimulation] = useState(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const timerRef = useRef(null)

  const runSimulation = useCallback(() => {
    const n = nQubits
    const aliceBits = randomBits(n)
    const aliceBases = randomBases(n)
    const bobBases = randomBases(n)

    const bobBits = bobBases.map((basis, i) => {
      if (basis === aliceBases[i]) return aliceBits[i]
      return Math.random() < 0.5 ? 0 : 1
    })

    let eveBits = null
    let eveBases = null
    if (eveEnabled) {
      eveBases = randomBases(n)
      eveBits = eveBases.map((basis, i) => {
        if (basis === aliceBases[i]) return aliceBits[i]
        return Math.random() < 0.5 ? 0 : 1
      })
      const intercepted = Math.floor(n * 0.4)
      const indices = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, intercepted)
      indices.forEach(i => {
        if (eveBases[i] !== aliceBases[i]) {
          bobBits[i] = eveBits[i]
        }
      })
    }

    const siftedIndices = []
    const discardedIndices = []
    bobBases.forEach((basis, i) => {
      if (basis === aliceBases[i]) siftedIndices.push(i)
      else discardedIndices.push(i)
    })

    const sampleSize = Math.min(5, siftedIndices.length)
    const sampleIndices = siftedIndices.slice(0, sampleSize)
    const errors = sampleIndices.filter(i => aliceBits[i] !== bobBits[i]).length
    const qber = sampleSize > 0 ? (errors / sampleSize) * 100 : 0

    const siftedKey = siftedIndices.map(i => aliceBits[i])
    const finalKeyBits = 256
    const siftedBits = siftedKey.length

    return {
      aliceBits, aliceBases, bobBases, bobBits,
      eveBits, eveBases,
      siftedIndices, discardedIndices,
      sampleIndices, errors, qber,
      siftedKey, siftedBits, finalKeyBits,
      n, eveEnabled,
    }
  }, [nQubits, eveEnabled])

  useEffect(() => {
    setSimulation(runSimulation())
    setCurrentPhase(0)
  }, [runSimulation])

  useEffect(() => {
    if (autoPlay && currentPhase < PHASES.length - 1) {
      timerRef.current = setTimeout(() => setCurrentPhase(p => p + 1), 2000)
      return () => clearTimeout(timerRef.current)
    }
    if (autoPlay && currentPhase >= PHASES.length - 1) {
      setAutoPlay(false)
    }
  }, [autoPlay, currentPhase])

  if (!simulation) return null

  const s = simulation
  const finalKeyWidth = Math.max(5, (256 / s.siftedBits) * 100)
  const autoBtnClass = autoPlay
    ? 'text-[10px] font-bold px-3 py-1.5 rounded-lg border transition bg-red-50 dark:bg-red-900/30 text-red-600 border-red-200 dark:border-red-800/40'
    : 'text-[10px] font-bold px-3 py-1.5 rounded-lg border transition bg-blue-50 dark:bg-blue-900/30 text-blue-600 border-blue-200 dark:border-blue-800/40'
  const qberColor = s.qber <= 5 ? 'text-emerald-500' : s.qber <= 11 ? 'text-amber-500' : 'text-red-500'

  function renderPhaseContent(phase) {
    if (phase.id === 'prepare') {
      return (
        <div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2 font-medium">
            Alice generates {s.n} random bits and encodes each in a random basis (+ or x):
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">#</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Bit</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Basis</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Photon</th>
                </tr>
              </thead>
              <tbody>
                {s.aliceBits.map((bit, i) => (
                  <tr key={i} className="border-b border-slate-50 dark:border-slate-800/50">
                    <td className="px-2 py-1 text-slate-500">{String(i + 1).padStart(2, '0')}</td>
                    <td className="px-2 py-1 text-blue-600 dark:text-blue-400 font-bold">{bit}</td>
                    <td className="px-2 py-1">
                      <span className={basisBadgeClass(s.aliceBases[i])}>{s.aliceBases[i]} ({BASIS[s.aliceBases[i]]})</span>
                    </td>
                    <td className="px-2 py-1">
                      <PolarizationViz basis={s.aliceBases[i]} bit={bit} size={22} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    }

    if (phase.id === 'transmit') {
      return (
        <div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2 font-medium">
            {s.eveEnabled
              ? "Eve intercepts photons on the quantum channel. She measures in random bases, introducing errors when her basis differs from Alice's."
              : 'Photons travel through the quantum channel (fiber optic or free-space). No eavesdropper detected.'}
          </p>
          <div className="flex items-center gap-4 py-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                <span className="text-sm font-black text-blue-600 dark:text-blue-400">A</span>
              </div>
              <span className="text-[10px] font-bold text-slate-500">Alice</span>
            </div>
            <div className="flex-1 relative h-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-blue-300 dark:border-blue-700" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(8, s.n) }, (_, i) => (
                    <PolarizationViz key={i} basis={s.aliceBases[i]} bit={s.aliceBits[i]} size={20} />
                  ))}
                  <span className="text-[9px] text-slate-400 self-center ml-1">...{s.n}</span>
                </div>
              </div>
              {s.eveEnabled && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-red-100 dark:bg-red-900/40 px-2 py-0.5 rounded-full border border-red-300 dark:border-red-700">
                    <Eye className="w-3 h-3 text-red-500 inline mr-1" />
                    <span className="text-[9px] font-bold text-red-600 dark:text-red-400">EVE</span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-500">Bob</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">B</span>
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (phase.id === 'measure') {
      return (
        <div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2 font-medium">
            Bob measures each photon in a randomly chosen basis. When his basis matches Alice&apos;s, he gets the correct bit.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">#</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Alice&apos;s Bit</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Alice Basis</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Bob Basis</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Bob&apos;s Bit</th>
                  <th className="px-2 py-1 text-left text-slate-400 font-bold">Result</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: s.n }, (_, i) => (
                  <BitRow
                    key={i}
                    index={i}
                    aliceBit={s.aliceBits[i]}
                    aliceBasis={s.aliceBases[i]}
                    bobBasis={s.bobBases[i]}
                    bobBit={s.bobBits[i]}
                    isKept={s.siftedIndices.includes(i)}
                    hasEve={s.eveEnabled}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    }

    if (phase.id === 'sift') {
      return (
        <div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2 font-medium">
            Alice and Bob publicly share their basis choices (NOT the bits). They keep only the bits where both used the same basis.
          </p>
          <div className="flex items-center gap-4 text-[10px]">
            <div className="flex-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 border border-emerald-200/60 dark:border-emerald-800/40">
              <p className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                Sifted Key: {s.siftedIndices.length} bits kept
              </p>
              <p className="font-mono text-emerald-600 dark:text-emerald-400">
                {s.siftedKey.join(' ')}
              </p>
            </div>
            <div className="flex-1 bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-200/60 dark:border-red-800/40">
              <p className="font-bold text-red-700 dark:text-red-300 mb-1">
                Discarded: {s.discardedIndices.length} bits
              </p>
              <p className="text-[9px] text-red-500 dark:text-red-400">
                Different bases {'\u2192'} no usable information
              </p>
            </div>
          </div>
          <p className="text-[9px] text-slate-400 mt-2">
            ~50% of bits are discarded because Alice and Bob independently chose different bases with probability 1/2.
          </p>
        </div>
      )
    }

    if (phase.id === 'qber') {
      const qberBadge = s.errors !== 0
        ? 'text-lg font-black text-red-500'
        : 'text-lg font-black text-emerald-500'
      let statusBlock = null
      if (s.qber > 11) {
        statusBlock = (
          <div className="bg-red-50 dark:bg-red-900/30 p-2 rounded-lg border border-red-200 dark:border-red-800/40">
            <p className="text-[10px] font-bold text-red-700 dark:text-red-300">
              {'\u26A0'} Eve detected! QBER {'>'} 11%. Abort key exchange.
            </p>
          </div>
        )
      } else if (s.eveEnabled) {
        statusBlock = (
          <div className="bg-amber-50 dark:bg-amber-900/30 p-2 rounded-lg border border-amber-200 dark:border-amber-800/40">
            <p className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
              Eve partially detected {'\u2014'} some errors present but below threshold.
            </p>
          </div>
        )
      } else {
        statusBlock = (
          <div className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800/40">
            <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {'\u2713'} Channel secure. QBER within expected noise floor.
            </p>
          </div>
        )
      }
      return (
        <div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2 font-medium">
            They sacrifice {s.sampleSize} random bits from the sifted key to estimate the error rate.
            If QBER {'>'} 11%, an eavesdropper is likely present.
          </p>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200/60 dark:border-slate-700/50">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-[9px] text-slate-400 font-bold">Sample Size</p>
                <p className="text-lg font-black text-slate-800 dark:text-white">{s.sampleSize}</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400 font-bold">Errors Found</p>
                <p className={qberBadge}>{s.errors}</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400 font-bold">QBER</p>
                <p className={'text-lg font-black ' + qberColor}>{s.qber.toFixed(1)}%</p>
              </div>
              <div className="flex-1">
                {statusBlock}
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (phase.id === 'privacy') {
      return (
        <div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2 font-medium">
            SHA-256 hash compression removes any partial information Eve may have gained.
            The sifted key is compressed to a fixed 256-bit final key.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-bold text-slate-400 w-16">Sifted</span>
              <div className="flex-1 bg-blue-100 dark:bg-blue-900/30 rounded-full h-4 overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }} />
              </div>
              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 w-20 text-right">{s.siftedBits} bits</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-bold text-slate-400 w-16">{'\u2192'} SHA-256</span>
              <div className="flex-1 text-center">
                <ArrowRight className="w-4 h-4 text-purple-500 mx-auto animate-bounce" />
              </div>
              <span className="w-20" />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-bold text-slate-400 w-16">Final Key</span>
              <div className="flex-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-full h-4 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: finalKeyWidth + '%' }} />
              </div>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 w-20 text-right">{s.finalKeyBits} bits</span>
            </div>
          </div>
          <div className="mt-2 bg-purple-50 dark:bg-purple-900/20 p-2 rounded-lg border border-purple-200/60 dark:border-purple-800/40">
            <p className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
              Privacy amplification eliminates {s.siftedBits - s.finalKeyBits} bits of potential Eve information.
              The final key is information-theoretically secure.
            </p>
          </div>
        </div>
      )
    }

    return null
  }

  function getDotClass(idx) {
    if (currentPhase === idx) return 'h-2 rounded-full transition-all bg-blue-500 w-6'
    if (currentPhase > idx) return 'w-2 h-2 rounded-full transition-all bg-emerald-500'
    return 'w-2 h-2 rounded-full transition-all bg-slate-300 dark:bg-slate-600'
  }

  return (
    <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-white/50 dark:border-[#1e3a5f]/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/40">
            <Atom className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">BB84 Protocol Trace</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              Step-by-step quantum key exchange {eveEnabled && '(with Eve)'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setAutoPlay(!autoPlay); if (!autoPlay) setCurrentPhase(0) }}
            className={autoBtnClass}
          >
            {autoPlay ? 'STOP' : 'AUTO-PLAY'}
          </button>
          <button
            onClick={() => { setSimulation(runSimulation()); setCurrentPhase(0) }}
            className="text-[10px] font-bold px-3 py-1.5 rounded-lg border bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            RE-RUN
          </button>
        </div>
      </div>

      <div className="p-5 space-y-3">
        {PHASES.map((phase, idx) => (
          <PhaseCard
            key={phase.id}
            phase={phase}
            isActive={currentPhase === idx}
            isComplete={currentPhase > idx}
          >
            {renderPhaseContent(phase)}
          </PhaseCard>
        ))}

        <div className="flex items-center justify-center gap-1.5 pt-2">
          {PHASES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPhase(idx)}
              className={getDotClass(idx)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
