import { Activity, Lock, RefreshCw, Key, ShieldCheck } from 'lucide-react';

export default function QKDStatusCard({
  status,
  entropy,
  keysRemaining,
  phase,
  isRotating,
  onRotateKeys,
}) {
  const isSecure = status === 'SECURE';
  const percentage = Math.min(Math.max((keysRemaining / 100) * 100, 0), 100);

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3 border border-purple-200/50 bg-white/80">
      {/* Top Header & Ping Beacon */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider">
          BB84 QKD Channel
        </span>
        <span className="relative flex h-2.5 w-2.5">
          {isSecure && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          )}
          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isSecure ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-amber-400'}`} />
        </span>
      </div>

      {/* Status Row */}
      <div className={`flex items-center gap-2 font-bold text-xs ${isSecure ? 'text-emerald-600' : 'text-amber-600'}`}>
        <Lock className="w-3.5 h-3.5" />
        <span>Status: {status}</span>
      </div>

      {/* Metrics */}
      <div className="space-y-1.5 text-[11px] font-mono text-slate-600 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/60">
        <div className="flex justify-between">
          <span className="text-slate-400">Phase:</span>
          <span className="font-semibold text-purple-700">{phase}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Entropy:</span>
          <span className="font-semibold text-slate-800">{entropy}</span>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-400">Key Bank:</span>
            <span className="font-semibold text-slate-800">{keysRemaining}/100</span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                keysRemaining > 30 ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-amber-500'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Key Rotation Button */}
      <button
        type="button"
        onClick={onRotateKeys}
        disabled={isRotating}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-all shadow-xs"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
        <span>{isRotating ? 'Generating 100 BB84 Keys...' : 'Rotate Quantum Keys'}</span>
      </button>

      {/* ETSI QKD Footer */}
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 justify-center">
        <Activity className="w-3 h-3 text-purple-500" />
        <span>ETSI GS QKD 014 Mock Node</span>
      </div>
    </div>
  );
}
