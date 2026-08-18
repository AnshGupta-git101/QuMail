import { Shield, Lock, Zap, CheckCircle2 } from 'lucide-react';
import { SECURITY_LEVELS } from '../utils/qkdSimulation';

const ICONS = { 1: Shield, 2: Lock, 3: Zap };

export default function SecurityLevelToggle({ level, onChange, disabled }) {
  return (
    <div className="security-selector">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Security Level</label>
        <span className="text-[11px] font-mono text-purple-600 font-semibold">
          {SECURITY_LEVELS[level].title}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {Object.entries(SECURITY_LEVELS).map(([key, config]) => {
          const num = Number(key);
          const Icon = ICONS[num];
          const isActive = level === num;
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onChange(num)}
              className={`security-option relative rounded-xl p-2.5 text-left transition-all border ${
                isActive ? 'active' : ''
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {isActive && <CheckCircle2 className="absolute top-2 right-2 w-3.5 h-3.5 text-purple-500" />}
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-bold text-slate-800">{config.label}</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">{config.title}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
