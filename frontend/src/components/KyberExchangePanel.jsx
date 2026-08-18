import { Key, Loader2, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { KYBER_STEPS } from '../utils/qkdSimulation';

export default function KyberExchangePanel({
  isRunning,
  currentStep,
  sharedSecret,
  onStartExchange,
}) {
  return (
    <div className="glass-panel rounded-3xl p-6 shadow-sm space-y-5 border border-purple-200/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-purple-100 text-purple-700">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Kyber-768 Lattice Key Exchange</h3>
            <p className="text-xs text-slate-500">NIST FIPS 203 / ML-KEM Post-Quantum Simulation</p>
          </div>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-semibold">
          ML-KEM-768
        </span>
      </div>

      <ol className="space-y-2.5">
        {KYBER_STEPS.map((step, index) => {
          const done = currentStep > index;
          const active = currentStep === index && isRunning;

          return (
            <li
              key={step.id}
              className={`flex items-center gap-3 text-xs rounded-2xl px-4 py-3 border transition-all duration-300 ${
                done
                  ? 'bg-emerald-50/90 text-emerald-800 border-emerald-200 shadow-xs'
                  : active
                  ? 'bg-purple-50/90 text-purple-800 border-purple-300 shadow-sm animate-pulse'
                  : 'bg-white/60 text-slate-500 border-slate-200/70'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : active ? (
                <Loader2 className="w-4 h-4 text-purple-600 shrink-0 animate-spin" />
              ) : (
                <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
              )}
              <span className="font-medium">{step.label}</span>
            </li>
          );
        })}
      </ol>

      {sharedSecret && (
        <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 shadow-inner space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Shared Quantum Key Secret (256-bit)</span>
            <span className="text-emerald-400 font-mono text-[11px]">Decapsulation Verified</span>
          </div>
          <p className="font-mono text-xs text-emerald-400 break-all leading-relaxed">{sharedSecret}</p>
        </div>
      )}

      <button
        type="button"
        onClick={onStartExchange}
        disabled={isRunning}
        className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-2xl transition-all shadow-md hover:shadow-lg hover:shadow-purple-500/20"
      >
        {isRunning ? 'Executing ML-KEM Lattice Encapsulation...' : 'Simulate Kyber-768 Key Exchange'}
      </button>
    </div>
  );
}
