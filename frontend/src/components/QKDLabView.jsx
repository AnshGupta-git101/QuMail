import { Zap, ShieldCheck, Cpu, Database, Activity, RefreshCw } from 'lucide-react';
import KyberExchangePanel from './KyberExchangePanel';

export default function QKDLabView({
  kyberRunning,
  kyberStep,
  kyberSecret,
  onStartExchange,
  qkdStatus,
  bb84Phase,
  entropy,
  keysRemaining,
}) {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 border border-purple-200/50 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">QKD Simulation & Cryptographic Lab</h2>
            <p className="text-xs text-slate-500">Interactive BB84 Quantum Sifting & NIST Kyber-768 ML-KEM Testbed</p>
          </div>
        </div>
        <span className="hidden sm:inline-block px-3 py-1 bg-purple-50 border border-purple-200 text-purple-700 text-xs font-mono font-semibold rounded-full">
          ETSI GS QKD 014 Ready
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Kyber Exchange Panel */}
        <KyberExchangePanel
          isRunning={kyberRunning}
          currentStep={kyberStep}
          sharedSecret={kyberSecret}
          onStartExchange={onStartExchange}
        />

        {/* Right: BB84 Protocol Real-Time State & Architecture */}
        <div className="space-y-5">
          <div className="glass-panel rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-bold text-slate-800">BB84 QKD Engine State</h3>
              </div>
              <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                qkdStatus === 'SECURE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {qkdStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Sifting Phase', value: bb84Phase, detail: 'Polarization match' },
                { label: 'Quantum Entropy', value: entropy, detail: 'Min entropy target > 0.99' },
                { label: 'Key Bank Status', value: `${keysRemaining}/100`, detail: '1024-bit paired keys' },
                { label: 'Key Manager API', value: 'Mock ETSI 014', detail: 'Single-use consumption' },
              ].map(({ label, value, detail }) => (
                <div key={label} className="bg-white/70 border border-slate-200/70 rounded-2xl p-3.5 space-y-0.5">
                  <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">{label}</p>
                  <p className="font-mono text-sm font-bold text-slate-800">{value}</p>
                  <p className="text-[10px] text-slate-500">{detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Post-Quantum Stack Overview */}
          <div className="glass-panel rounded-3xl p-6 shadow-sm border border-purple-200/50 bg-gradient-to-br from-purple-50/40 via-white to-indigo-50/30 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
              <h4 className="text-sm font-bold text-purple-950">QuMail Security Stack Architecture</h4>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                <span><strong>Level 3 (One-Time Pad)</strong>: Information-theoretic security via XOR encryption against BB84 pre-shared key material.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span><strong>Level 2 (Quantum AES-256-GCM)</strong>: HKDF-SHA256 derivation bound to sender/receiver context with fresh 12-byte random nonces per transmission.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <span><strong>Kyber-768 (ML-KEM)</strong>: Post-quantum lattice encapsulation for post-hackathon peer-to-peer real-time key exchange.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
