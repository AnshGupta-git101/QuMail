import { Shield, ShieldCheck, ShieldAlert, Lock, Key, Zap, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'

const COMPARISONS = [
  {
    algorithm: 'RSA-2048',
    type: 'Asymmetric',
    keyExchange: 'Mathematical (factoring)',
    quantumSafe: false,
    securityBasis: 'Computational hardness',
    keySize: '2048 bits',
    speed: 'Fast',
    qkdCompatible: false,
    brokenBy: 'Shor\'s algorithm (quantum)',
    useCase: 'TLS, HTTPS, legacy email',
    icon: Lock,
    color: 'slate',
  },
  {
    algorithm: 'AES-256-GCM',
    type: 'Symmetric',
    keyExchange: 'QKD / DH / ECDH',
    quantumSafe: true,
    securityBasis: 'Computational (2^256 brute force)',
    keySize: '256 bits',
    speed: 'Very Fast',
    qkdCompatible: true,
    brokenBy: 'Grover\'s (halves to 128-bit)',
    useCase: 'Bulk encryption, L2 in QuMail',
    icon: Shield,
    color: 'blue',
  },
  {
    algorithm: 'OTP-XOR',
    type: 'Symmetric',
    keyExchange: 'QKD (pre-shared)',
    quantumSafe: true,
    securityBasis: 'Information-theoretic (Shannon)',
    keySize: '= message length',
    speed: 'Fast (XOR)',
    qkdCompatible: true,
    brokenBy: 'Nothing (perfect secrecy)',
    useCase: 'Top-secret, L3 in QuMail',
    icon: Zap,
    color: 'purple',
  },
  {
    algorithm: 'ML-KEM (Kyber-768)',
    type: 'Post-Quantum KEM',
    keyExchange: 'Lattice-based math',
    quantumSafe: true,
    securityBasis: 'Computational (MLWE problem)',
    keySize: '1184 bytes (pk)',
    speed: 'Fast',
    qkdCompatible: false,
    brokenBy: 'Unknown (NIST standardized 2024)',
    useCase: 'TLS 1.3, future email',
    icon: ShieldCheck,
    color: 'cyan',
  },
  {
    algorithm: 'BB84 QKD',
    type: 'Quantum Key Distribution',
    keyExchange: 'Photon polarization',
    quantumSafe: true,
    securityBasis: 'Physics (no-cloning theorem)',
    keySize: 'Variable (quantum channel)',
    speed: '~1-100 kbps',
    qkdCompatible: true,
    brokenBy: 'Nothing (physics-guaranteed)',
    useCase: 'QuMail key generation',
    icon: Key,
    color: 'emerald',
  },
]

const colorMap = {
  slate: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700' },
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800/40' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800/40' },
  cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/30', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-200 dark:border-cyan-800/40' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800/40' },
}

export default function SecurityComparisonTable() {
  return (
    <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-white/50 dark:border-[#1e3a5f]/60">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/40">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Security Algorithm Comparison</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">RSA vs AES vs OTP vs ML-KEM vs BB84</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th className="text-left px-4 py-2.5 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Algorithm</th>
              <th className="text-left px-4 py-2.5 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Type</th>
              <th className="text-left px-4 py-2.5 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Security Basis</th>
              <th className="text-center px-4 py-2.5 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Quantum Safe</th>
              <th className="text-left px-4 py-2.5 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">QKD Compatible</th>
              <th className="text-left px-4 py-2.5 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Broken By</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISONS.map((algo) => {
              const c = colorMap[algo.color]
              const Icon = algo.icon
              return (
                <tr key={algo.algorithm} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded-lg ${c.bg}`}>
                        <Icon className={`w-3 h-3 ${c.text}`} />
                      </div>
                      <span className="font-bold text-slate-800 dark:text-white">{algo.algorithm}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400 font-medium">{algo.type}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{algo.securityBasis}</td>
                  <td className="px-4 py-3 text-center">
                    {algo.quantumSafe ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400 mx-auto" />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {algo.qkdCompatible ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Yes
                      </span>
                    ) : (
                      <span className="text-slate-400 font-medium">No</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 italic">{algo.brokenBy}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Key Insight */}
      <div className="px-5 py-3 bg-gradient-to-r from-emerald-50/50 to-blue-50/50 dark:from-emerald-900/10 dark:to-blue-900/10 border-t border-white/50 dark:border-[#1e3a5f]/40">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Why QuMail uses QKD + OTP:</strong> RSA can be broken by quantum computers (Shor's algorithm).
            AES-256 is quantum-resistant but relies on computational hardness. OTP-XOR with QKD keys provides
            <strong> information-theoretic security</strong> — guaranteed by the laws of physics, not math.
            The no-cloning theorem prevents Eve from copying quantum states without detection.
          </p>
        </div>
      </div>
    </div>
  )
}
