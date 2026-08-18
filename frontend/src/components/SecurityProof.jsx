import { useState } from 'react'
import {
  ShieldCheck, Atom, AlertTriangle, Lock, Eye, Copy, Zap, ChevronDown, ChevronUp,
  BookOpen, Lightbulb,
} from 'lucide-react'

const PROOFS = [
  {
    id: 'no-cloning',
    title: 'No-Cloning Theorem',
    icon: Copy,
    color: 'blue',
    summary: 'Unknown quantum states cannot be perfectly copied.',
    detail: `The no-cloning theorem (Wootters & Zurek, 1982) proves that it is impossible to create an identical copy of an arbitrary unknown quantum state. This means Eve cannot intercept Alice's photons, copy them, and forward the originals to Bob. Any measurement by Eve necessarily disturbs the quantum state.`,
    equation: '|ψ⟩ → |ψ⟩|ψ⟩  is IMPOSSIBLE for unknown |ψ⟩',
    implications: [
      'Eve cannot clone photons without detection',
      'Physical law, not computational assumption, guarantees security',
      'Even infinite computing power cannot break this',
    ],
  },
  {
    id: 'heisenberg',
    title: 'Heisenberg Uncertainty Principle',
    icon: Eye,
    color: 'purple',
    summary: 'Measuring a quantum state disturbs it.',
    detail: `In BB84, Alice encodes bits in two incompatible bases (+ and x). These bases are conjugate — measuring in the wrong basis inevitably introduces errors. Eve doesn't know which basis Alice used, so she must guess. When she guesses wrong (50% of the time), she disturbs the photon state, introducing detectable errors.`,
    equation: 'ΔxΔp ≥ ℏ/2  →  Wrong-basis measurement = random result',
    implications: [
      'Eve\'s wrong-basis measurements introduce ~25% QBER',
      'Errors are detectable during basis sifting',
      'No stealthy eavesdropping is possible',
    ],
  },
  {
    id: 'qber-threshold',
    title: 'QBER Security Threshold',
    icon: AlertTriangle,
    color: 'amber',
    summary: 'Error rate reveals eavesdropping with certainty.',
    detail: `In a noiseless BB84 channel without eavesdropping, QBER = 0%. With Eve intercepting, QBER rises to ~25% (for full interception) or proportionally less for partial interception. The security threshold is ~11% — above this, Eve must have gained information about the key. Even below threshold, privacy amplification removes her partial information.`,
    equation: 'QBER > 11%  →  Eve has gained info  →  ABORT',
    implications: [
      '11% threshold is derived from Shor-Preskill security proof',
      'Below 11%: privacy amplification still produces secure key',
      'Above 11%: key exchange aborted, channel re-established',
    ],
  },
  {
    id: 'shannon',
    title: 'Shannon Perfect Secrecy (OTP)',
    icon: Lock,
    color: 'emerald',
    summary: 'OTP with QKD keys = information-theoretic security.',
    detail: `Claude Shannon proved in 1949 that the one-time pad achieves perfect secrecy: the ciphertext reveals absolutely nothing about the plaintext. Combined with QKD (which provides truly random, secret keys), OTP-XOR becomes the only encryption scheme that is provably unbreakable — even against adversaries with infinite computational resources.`,
    equation: 'H(M|C) = H(M)  →  Ciphertext gives zero information about M',
    implications: [
      'Not "hard to break" — literally impossible to break',
      'No key reuse, no patterns, no computational shortcuts',
      'QuMail Level 3 = QKD + OTP = perfect secrecy',
    ],
  },
  {
    id: 'bb84-proof',
    title: 'BB84 Security Proof (Shor-Preskill)',
    icon: BookOpen,
    color: 'indigo',
    summary: 'Formally proven secure against all attacks.',
    detail: `In 2000, Shor and Preskill provided a complete security proof for BB84. They showed that BB84 is equivalent to entanglement distillation, and that an eavesdropper's information about the final key can be bounded and eliminated through privacy amplification. The proof holds against ALL attacks (not just intercept-resend), including collective and coherent attacks.`,
    equation: 'I(A:E) ≤ 2h(QBER)  →  Eve\'s info bounded by QBER',
    implications: [
      'Security holds against any quantum attack strategy',
      'QBER directly bounds Eve\'s maximum information',
      'Privacy amplification reduces Eve\'s info to negligible',
    ],
  },
]

const colorMap = {
  blue: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800/40' },
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800/40' },
  amber: { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800/40' },
  emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800/40' },
  indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-200 dark:border-indigo-800/40' },
}

export default function SecurityProof() {
  const [expanded, setExpanded] = useState(null)

  return (
    <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-white/50 dark:border-[#1e3a5f]/60 flex items-center gap-3">
        <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Security Proof</h3>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Why BB84 is provably unbreakable</p>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {PROOFS.map((proof) => {
          const Icon = proof.icon
          const c = colorMap[proof.color]
          const isOpen = expanded === proof.id
          return (
            <div key={proof.id} className={`rounded-xl border transition-all duration-200 ${
              isOpen ? `${c.border} shadow-sm` : 'border-slate-100 dark:border-slate-800'
            }`}>
              <button
                onClick={() => setExpanded(isOpen ? null : proof.id)}
                className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition rounded-xl"
              >
                <div className={`p-1.5 rounded-lg ${c.bg}`}>
                  <Icon className={`w-3.5 h-3.5 ${c.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-white">{proof.title}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{proof.summary}</p>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                    {proof.detail}
                  </p>

                  {/* Equation */}
                  <div className={`${c.bg} rounded-lg p-2.5 mb-3 border ${c.border}`}>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1">Key Formula:</p>
                    <p className="font-mono text-xs text-slate-700 dark:text-slate-200">{proof.equation}</p>
                  </div>

                  {/* Implications */}
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3" /> Implications
                    </p>
                    <ul className="space-y-1">
                      {proof.implications.map((imp, i) => (
                        <li key={i} className="flex items-start gap-2 text-[10px] text-slate-600 dark:text-slate-400">
                          <Zap className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                          {imp}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {/* Bottom line */}
        <div className="mt-2 bg-gradient-to-r from-emerald-50/50 to-blue-50/50 dark:from-emerald-900/10 dark:to-blue-900/10 rounded-xl p-3 border border-emerald-200/40 dark:border-emerald-800/30">
          <div className="flex items-start gap-2">
            <Atom className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong>Bottom line:</strong> BB84 security is guaranteed by the laws of physics (quantum mechanics),
              not by computational hardness assumptions. No amount of computing power — classical or quantum —
              can break it. This is fundamentally different from RSA/AES, which become vulnerable as computers get faster.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
