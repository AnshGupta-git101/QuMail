import { useMemo } from 'react'
import {
  BrainCircuit, ShieldCheck, Activity, Zap, LockKeyhole,
  Key, Radio, CheckCircle2, AlertTriangle,
} from 'lucide-react'

export default function SmartSecurityPanel({
  emails = [],
  qkdReady,
  keysRemaining,
  totalKeys,
  usedKeys,
  keySizeBytes,
  onRefresh,
}) {
  const stats = useMemo(() => {
    const inbox = emails.filter((m) => !m.to)
    const sent = emails.filter((m) => m.to)
    const l1 = inbox.filter((m) => m.security_level === 1).length
    const l2 = inbox.filter((m) => m.security_level === 2).length
    const l3 = inbox.filter((m) => m.security_level === 3).length
    const quantumProtected = l2 + l3
    const totalInbox = inbox.length
    const protectionRate = totalInbox > 0 ? Math.round((quantumProtected / totalInbox) * 100) : 100

    return { inbox: totalInbox, sent: sent.length, l1, l2, l3, quantumProtected, protectionRate }
  }, [emails])

  const keyUtilization = totalKeys > 0 ? Math.round((usedKeys / totalKeys) * 100) : 0

  return (
    <section className="smart-security-panel rounded-3xl overflow-hidden">
      <div className="relative p-5 md:p-6">
        <div className="smart-grid" />
        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start gap-3 mb-5">
            <div className="smart-ai-icon">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">QuMail Intelligence</h3>
                <span className="ai-live-pill"><span /> LIVE</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Real-time encryption health and quantum key readiness.
              </p>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <Metric
              icon={ShieldCheck}
              label="Protection Rate"
              value={`${stats.protectionRate}%`}
              detail={`${stats.quantumProtected}/${stats.inbox} quantum-encrypted`}
              color="emerald"
            />
            <Metric
              icon={LockKeyhole}
              label="Key Bank"
              value={`${keysRemaining}`}
              detail={`${keyUtilization}% utilized`}
              color="blue"
            />
            <Metric
              icon={Zap}
              label="L3 OTP"
              value={`${stats.l3}`}
              detail="Perfect secrecy"
              color="purple"
            />
            <Metric
              icon={Radio}
              label="Channel"
              value={qkdReady ? 'Active' : 'Syncing'}
              detail={qkdReady ? `${keySizeBytes}B keys` : 'Connecting...'}
              color={qkdReady ? 'cyan' : 'amber'}
            />
          </div>

          {/* Encryption Breakdown */}
          <div className="mt-4 bg-white/60 dark:bg-[#0f2137]/80 rounded-xl p-3.5 border border-white/80 dark:border-[#1e3a5f] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
              Encryption Breakdown
            </p>
            <div className="flex gap-1.5 h-3 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              {stats.inbox > 0 ? (
                <>
                  {stats.l1 > 0 && (
                    <div
                      className="bg-slate-400 dark:bg-slate-500 rounded-full transition-all duration-500"
                      style={{ width: `${(stats.l1 / stats.inbox) * 100}%` }}
                      title={`L1: ${stats.l1} messages`}
                    />
                  )}
                  {stats.l2 > 0 && (
                    <div
                      className="bg-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${(stats.l2 / stats.inbox) * 100}%` }}
                      title={`L2 AES: ${stats.l2} messages`}
                    />
                  )}
                  {stats.l3 > 0 && (
                    <div
                      className="bg-purple-500 rounded-full transition-all duration-500"
                      style={{ width: `${(stats.l3 / stats.inbox) * 100}%` }}
                      title={`L3 OTP: ${stats.l3} messages`}
                    />
                  )}
                </>
              ) : (
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full" />
              )}
            </div>
            <div className="flex items-center gap-3 mt-2 text-[9px] font-semibold text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400" /> L1 Standard</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> L2 AES-256</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500" /> L3 OTP</span>
            </div>
          </div>

          {/* Key Bank Health */}
          <div className="mt-3 bg-white/60 dark:bg-[#0f2137]/80 rounded-xl p-3.5 border border-white/80 dark:border-[#1e3a5f] shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Key Bank Health
              </p>
              <span className="text-[9px] font-mono text-slate-400">
                {usedKeys}/{totalKeys} consumed
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  keyUtilization > 80 ? 'bg-red-500' : keyUtilization > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${keyUtilization}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <span className={`text-[9px] font-bold ${
                keyUtilization > 80 ? 'text-red-500' : keyUtilization > 50 ? 'text-amber-500' : 'text-emerald-500'
              }`}>
                {keyUtilization > 80 ? 'Low key supply — generate more' : keyUtilization > 50 ? 'Moderate usage' : 'Healthy key supply'}
              </span>
              {keysRemaining < 10 && (
                <span className="flex items-center gap-1 text-[9px] text-amber-500 font-bold">
                  <AlertTriangle className="w-3 h-3" /> Regenerate
                </span>
              )}
            </div>
          </div>

          {/* Security Insight */}
          <div className="mt-3 smart-insight flex-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <div>
              <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Security Status</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {stats.protectionRate >= 80
                  ? `${stats.protectionRate}% of inbox messages use quantum-encrypted channels. ${stats.l3} messages have perfect secrecy via OTP.`
                  : `${100 - stats.protectionRate}% of messages lack quantum encryption. Consider upgrading to L2 or L3 for sensitive data.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const colorClasses = {
  emerald: 'text-emerald-500',
  blue: 'text-blue-500',
  purple: 'text-purple-500',
  cyan: 'text-cyan-500',
  amber: 'text-amber-500',
  red: 'text-red-500',
}

function Metric({ icon: Icon, label, value, detail, color = 'slate' }) {
  return (
    <div className="smart-metric bg-white/60 dark:bg-[#0f2137]/80 rounded-xl p-3 border border-white/80 dark:border-[#1e3a5f] shadow-sm">
      <div className="flex items-center justify-between">
        <Icon className={`w-4 h-4 ${colorClasses[color] || 'text-slate-400'}`} />
        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">{label}</span>
      </div>
      <p className="text-xl font-black tracking-tight text-slate-900 dark:text-white mt-2">{value}</p>
      <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">{detail}</p>
    </div>
  )
}
