import React, { useState, useEffect } from 'react'
import { Atom, ArrowLeft, Info, Zap, CheckCircle2 } from 'lucide-react'

const BASIS_NAMES = ['Rectilinear (+)', 'Diagonal (×)']
const BASIS_SYMBOLS = ['⊕', '⊗']

function BlochSphere({ theta, phi, label }) {
  const cx = 100, cy = 100, r = 70
  const x = cx + r * Math.sin(theta) * Math.cos(phi)
  const y = cy - r * Math.cos(theta)
  const z = r * Math.sin(theta) * Math.sin(phi)

  return (
    <svg viewBox="0 0 200 200" className="w-32 h-32">
      {/* Equator ellipse */}
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.3} fill="none" stroke="#475569" strokeWidth="0.8" strokeDasharray="3 2" />
      {/* Vertical axis */}
      <line x1={cx} y1={cy - r - 10} x2={cx} y2={cy + r + 10} stroke="#334155" strokeWidth="0.6" />
      {/* Horizontal axis */}
      <line x1={cx - r - 10} y1={cy} x2={cx + r + 10} y2={cy} stroke="#334155" strokeWidth="0.6" />
      {/* |0⟩ label */}
      <text x={cx + 4} y={cy - r - 12} fill="#a78bfa" fontSize="10" fontWeight="bold">|0⟩</text>
      {/* |1⟩ label */}
      <text x={cx + 4} y={cy + r + 18} fill="#a78bfa" fontSize="10" fontWeight="bold">|1⟩</text>
      {/* Vector arrow */}
      <line x1={cx} y1={cy} x2={x} y2={y} stroke="#a78bfa" strokeWidth="2" />
      <circle cx={x} cy={y} r="4" fill="#a78bfa" />
      {label && <text x={cx - 20} y={190} fill="#94a3b8" fontSize="8" className="text-center">{label}</text>}
    </svg>
  )
}

function PolarizationViz({ basis, bit }) {
  const cx = 40, cy = 40, r = 28
  let angle = 0
  if (basis === 0) angle = bit === 0 ? 0 : 90
  else angle = bit === 0 ? 45 : 135

  const rad = (angle * Math.PI) / 180
  const x2 = cx + r * Math.cos(rad)
  const y2 = cy - r * Math.sin(rad)

  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#334155" strokeWidth="0.6" strokeDasharray="2 2" />
      <line x1={cx} y1={cy - r - 5} x2={cx} y2={cy + r + 5} stroke="#1e293b" strokeWidth="0.4" />
      <line x1={cx - r - 5} y1={cy} x2={cx + r + 5} y2={cy} stroke="#1e293b" strokeWidth="0.4" />
      {/* Photon wave */}
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#a78bfa" strokeWidth="2" />
      <circle cx={x2} cy={y2} r="3" fill="#a78bfa" />
      <circle cx={x2} cy={y2} r="6" fill="none" stroke="#a78bfa" strokeWidth="0.5" opacity="0.4" />
    </svg>
  )
}

function StepCard({ number, title, description, children }) {
  return (
    <div className="rounded-2xl border border-purple-500/20 bg-white/[.03] backdrop-blur-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-purple-500/10 flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">{number}</div>
        <span className="text-sm font-bold text-purple-200">{title}</span>
      </div>
      <div className="p-4 space-y-3">
        <p className="text-xs text-purple-300/70 leading-relaxed">{description}</p>
        {children}
      </div>
    </div>
  )
}

export default function QubitExplainer({ onClose }) {
  const [activeDemo, setActiveDemo] = useState(null)
  const [qubitBits] = useState(() => Array.from({ length: 8 }, () => Math.round(Math.random())))
  const [qubitBases] = useState(() => Array.from({ length: 8 }, () => Math.round(Math.random())))
  const [measureBases] = useState(() => Array.from({ length: 8 }, () => Math.round(Math.random())))
  const [showMeasurement, setShowMeasurement] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShowMeasurement(true), 2000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto py-8 px-4">
      <div className="bg-[#0a0e1a] rounded-2xl shadow-2xl w-full max-w-5xl border border-purple-500/20 animate-fadeIn overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-purple-500/15 flex items-center justify-between bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Atom className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">What is a Qubit?</h2>
              <p className="text-[11px] text-purple-300/60">Quantum bit fundamentals for QuMail's key exchange</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition text-purple-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Section 1: Classical vs Qubit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StepCard number="1" title="Classical Bit vs Qubit" description="A classical bit is either 0 or 1. A qubit can exist in a superposition of both states simultaneously until measured.">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Classical Bit</p>
                  <div className="flex justify-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center text-lg font-mono font-bold text-white">0</div>
                    <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center text-lg font-mono font-bold text-white">1</div>
                  </div>
                  <p className="text-[9px] text-slate-500 mt-2">Definite state at all times</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-purple-900/30 border border-purple-500/30">
                  <p className="text-[10px] font-bold text-purple-400 uppercase mb-2">Qubit (|ψ⟩)</p>
                  <div className="flex justify-center">
                    <BlochSphere theta={Math.PI / 4} phi={Math.PI / 3} />
                  </div>
                  <p className="text-[9px] text-purple-400/60 mt-1">Superposition until measured</p>
                </div>
              </div>
            </StepCard>

            <StepCard number="2" title="Measurement Bases" description="Qubits are encoded as photon polarizations. The receiver must measure in the correct basis to read the bit.">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Rectilinear ⊕</p>
                  <PolarizationViz basis={0} bit={0} />
                  <p className="text-[9px] text-slate-500 mt-1">Horizontal = 0, Vertical = 1</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-purple-900/30 border border-purple-500/30">
                  <p className="text-[10px] font-bold text-purple-400 uppercase mb-1">Diagonal ⊗</p>
                  <PolarizationViz basis={1} bit={0} />
                  <p className="text-[9px] text-purple-400/60 mt-1">45° = 0, 135° = 1</p>
                </div>
              </div>
              <div className="flex items-start gap-2 mt-2 p-2 rounded-lg bg-indigo-900/20 border border-indigo-500/20">
                <Info className="w-3.5 h-3.5 text-indigo-400 mt-0.5 flex-shrink-0" />
                <p className="text-[10px] text-indigo-300/70 leading-relaxed">
                  If Alice sends |+⟩ (rectilinear 0) and Bob measures in diagonal basis, he gets a random result — the information is lost. This is the core of BB84 security.
                </p>
              </div>
            </StepCard>
          </div>

          {/* Section 2: Live BB84 Bit Exchange */}
          <StepCard number="3" title="Live BB84 Bit Exchange" description="Watch Alice prepare 8 qubits with random bits and bases. Bob measures with his own random bases. Only matching bases produce the shared key.">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="text-purple-400/70 uppercase tracking-wider">
                    <th className="py-1.5 px-2 text-left font-bold">Bit #</th>
                    <th className="py-1.5 px-2 text-center font-bold">Alice's Bit</th>
                    <th className="py-1.5 px-2 text-center font-bold">Alice's Basis</th>
                    <th className="py-1.5 px-2 text-center font-bold">Photon Sent</th>
                    <th className="py-1.5 px-2 text-center font-bold">Bob's Basis</th>
                    {showMeasurement && <th className="py-1.5 px-2 text-center font-bold">Bob's Result</th>}
                    {showMeasurement && <th className="py-1.5 px-2 text-center font-bold">Match?</th>}
                  </tr>
                </thead>
                <tbody>
                  {qubitBits.map((bit, i) => {
                    const aliceBasis = qubitBases[i]
                    const bobBasis = measureBases[i]
                    const match = aliceBasis === bobBasis
                    const bobResult = match ? bit : Math.round(Math.random())
                    return (
                      <tr key={i} className={`border-t border-purple-500/10 ${match ? 'bg-emerald-900/10' : 'bg-red-900/5'}`}>
                        <td className="py-1.5 px-2 text-slate-400 font-mono">{i + 1}</td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="inline-block w-5 h-5 rounded bg-purple-800/50 text-purple-200 font-mono font-bold leading-5">{bit}</span>
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="text-purple-300">{BASIS_SYMBOLS[aliceBasis]}</span>
                          <span className="text-purple-500/50 ml-1">{BASIS_NAMES[aliceBasis].split(' ')[0]}</span>
                        </td>
                        <td className="py-1.5 px-2 flex justify-center">
                          <PolarizationViz basis={aliceBasis} bit={bit} />
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="text-indigo-300">{BASIS_SYMBOLS[bobBasis]}</span>
                          <span className="text-indigo-500/50 ml-1">{BASIS_NAMES[bobBasis].split(' ')[0]}</span>
                        </td>
                        {showMeasurement && (
                          <>
                            <td className="py-1.5 px-2 text-center">
                              <span className={`inline-block w-5 h-5 rounded font-mono font-bold leading-5 ${match ? 'bg-emerald-800/50 text-emerald-200' : 'bg-slate-700/50 text-slate-400'}`}>
                                {bobResult}
                              </span>
                            </td>
                            <td className="py-1.5 px-2 text-center">
                              {match ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                              ) : (
                                <span className="text-[9px] text-red-400">Discard</span>
                              )}
                            </td>
                          </>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {showMeasurement && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/20 animate-fadeIn">
                <p className="text-[11px] text-emerald-300 font-bold mb-1 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" /> Shared Key Extracted
                </p>
                <div className="flex gap-1 flex-wrap">
                  {qubitBits.map((bit, i) => {
                    if (qubitBases[i] !== measureBases[i]) return null
                    return (
                      <span key={i} className="inline-block w-6 h-6 rounded bg-emerald-700/50 text-emerald-200 font-mono text-[11px] font-bold leading-6 text-center">
                        {bit}
                      </span>
                    )
                  })}
                </div>
                <p className="text-[9px] text-emerald-400/60 mt-1.5">
                  {qubitBits.filter((_, i) => qubitBases[i] === measureBases[i]).length} of {qubitBits.length} bits retained (≈50% expected from random bases)
                </p>
              </div>
            )}
          </StepCard>

          {/* Section 3: Why it's secure */}
          <StepCard number="4" title="Why BB84 is Secure" description="Quantum mechanics guarantees that any eavesdropper (Eve) will disturb the qubits, revealing her presence.">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-purple-900/20 border border-purple-500/20">
                <p className="text-[11px] font-bold text-purple-300 mb-1">No-Cloning Theorem</p>
                <p className="text-[9px] text-purple-400/60 leading-relaxed">An unknown quantum state cannot be perfectly copied. Eve cannot duplicate photons to measure them herself.</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-900/20 border border-indigo-500/20">
                <p className="text-[11px] font-bold text-indigo-300 mb-1">Measurement Disturbs State</p>
                <p className="text-[9px] text-indigo-400/60 leading-relaxed">Measuring in the wrong basis gives random results. Eve's interference introduces ~25% error rate detectable during sifting.</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-900/20 border border-blue-500/20">
                <p className="text-[11px] font-bold text-blue-300 mb-1">Information-Theoretic Security</p>
                <p className="text-[9px] text-blue-400/60 leading-relaxed">OTP-XOR with the shared key provides perfect secrecy — mathematically proven, not just computationally hard.</p>
              </div>
            </div>
          </StepCard>
        </div>
      </div>
    </div>
  )
}
