import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import {
  Activity, ShieldCheck, ShieldAlert, Zap, Key, RefreshCw,
  Radio, LockKeyhole, AlertTriangle, CheckCircle2, XCircle, Wifi,
  Sliders, TrendingDown, Clock,
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts'
import { getQBERStats } from '../api/client'

const QBER_THRESHOLD_SECURE = 5
const QBER_THRESHOLD_NOISY = 11

function getQBERColor(qber) {
  if (qber <= QBER_THRESHOLD_SECURE) return { ring: '#10b981', text: 'text-emerald-500', label: 'SECURE' }
  if (qber <= QBER_THRESHOLD_NOISY) return { ring: '#f59e0b', text: 'text-amber-500', label: 'NOISY' }
  return { ring: '#ef4444', text: 'text-red-500', label: 'COMPROMISED' }
}

function GaugeRing({ value, max = 25, size = 140, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const pct = Math.min(value / max, 1)
  const offset = circumference * (1 - pct)
  const color = getQBERColor(value)
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="currentColor" strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-700" />
        <circle cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color.ring} strokeWidth={strokeWidth}
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.3s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-2xl font-black tracking-tight ${color.text}`}>
          {value.toFixed(1)}%
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">QBER</span>
      </div>
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, unit, color = 'text-slate-600 dark:text-slate-300' }) {
  return (
    <div className="bg-white/60 dark:bg-[#0f2137]/80 rounded-xl p-3 border border-white/80 dark:border-[#1e3a5f] shadow-sm">
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className={`w-3.5 h-3.5 ${color}`} />
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-black text-slate-800 dark:text-white tracking-tight">{value}</span>
        {unit && <span className="text-[10px] font-semibold text-slate-400">{unit}</span>}
      </div>
    </div>
  )
}

function KeyRateChart({ qber }) {
  const points = useMemo(() => {
    const pts = []
    for (let q = 0; q <= 25; q += 1) {
      const keyRate = Math.max(0, 1 - 2 * (q / 100)) * 100
      pts.push({ qber: q, rate: keyRate })
    }
    return pts
  }, [])

  const svgW = 300
  const svgH = 80
  const padL = 30
  const padR = 10
  const padT = 5
  const padB = 20
  const plotW = svgW - padL - padR
  const plotH = svgH - padT - padB

  const pathD = points.map((p, i) => {
    const x = padL + (p.qber / 25) * plotW
    const y = padT + (1 - p.rate / 100) * plotH
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  const currentX = padL + (Math.min(qber, 25) / 25) * plotW
  const currentRate = Math.max(0, 1 - 2 * (qber / 100)) * 100
  const currentY = padT + (1 - currentRate / 100) * plotH

  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-700/50">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Key Rate vs QBER</span>
        <span className="text-[9px] font-mono text-slate-500">
          {currentRate.toFixed(0)}% @ {qber.toFixed(1)}%
        </span>
      </div>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full" style={{ height: 80 }}>
        {[0, 25, 50, 75, 100].map(v => {
          const y = padT + (1 - v / 100) * plotH
          return (
            <g key={v}>
              <line x1={padL} y1={y} x2={svgW - padR} y2={y}
                stroke="currentColor" strokeWidth="0.5" className="text-slate-200 dark:text-slate-700" />
              <text x={padL - 3} y={y + 3} textAnchor="end"
                className="fill-slate-400 dark:fill-slate-500" fontSize="7" fontFamily="monospace">
                {v}%
              </text>
            </g>
          )
        })}
        {[0, 5, 10, 15, 20, 25].map(v => {
          const x = padL + (v / 25) * plotW
          return (
            <text key={v} x={x} y={svgH - 2} textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500" fontSize="7" fontFamily="monospace">
              {v}
            </text>
          )
        })}
        <rect x={padL} y={padT} width={(QBER_THRESHOLD_SECURE / 25) * plotW} height={plotH}
          fill="#10b981" opacity="0.08" />
        <rect x={padL + (QBER_THRESHOLD_SECURE / 25) * plotW} y={padT}
          width={((QBER_THRESHOLD_NOISY - QBER_THRESHOLD_SECURE) / 25) * plotW} height={plotH}
          fill="#f59e0b" opacity="0.08" />
        <rect x={padL + (QBER_THRESHOLD_NOISY / 25) * plotW} y={padT}
          width={((25 - QBER_THRESHOLD_NOISY) / 25) * plotW} height={plotH}
          fill="#ef4444" opacity="0.08" />
        <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" />
        <line x1={padL + (QBER_THRESHOLD_NOISY / 25) * plotW} y1={padT}
          x2={padL + (QBER_THRESHOLD_NOISY / 25) * plotW} y2={padT + plotH}
          stroke="#ef4444" strokeWidth="1" strokeDasharray="3,2" />
        <text x={padL + (QBER_THRESHOLD_NOISY / 25) * plotW + 2} y={padT + 8}
          className="fill-red-400 dark:fill-red-500" fontSize="6" fontFamily="monospace">
          11% threshold
        </text>
        <circle cx={currentX} cy={currentY} r="4" fill={getQBERColor(qber).ring} />
        <circle cx={currentX} cy={currentY} r="6" fill="none" stroke={getQBERColor(qber).ring}
          strokeWidth="1.5" opacity="0.4" />
      </svg>
      <p className="text-[9px] text-slate-400 mt-1 font-medium">
        Key rate = fraction of sifted bits usable after error correction. Drops to 0 at 50% QBER.
      </p>
    </div>
  )
}

function LiveHistoryChart({ history }) {
  if (history.length < 2) {
    return (
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-700/50">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="w-3 h-3 text-slate-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Live QBER History</span>
        </div>
        <p className="text-[10px] text-slate-400 text-center py-4">Collecting data points... (updates every 15s)</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-700/50">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-slate-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Live QBER History</span>
        </div>
        <span className="text-[9px] font-mono text-slate-500">{history.length} samples</span>
      </div>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="qberGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-700" />
          <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#94a3b8' }} />
          <YAxis domain={[0, 25]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: 8,
              fontSize: 11,
              color: '#f8fafc',
            }}
            formatter={(value) => [`${value.toFixed(1)}%`, 'QBER']}
            labelFormatter={(label) => `Time: ${label}`}
          />
          <ReferenceLine y={QBER_THRESHOLD_NOISY} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1} />
          <ReferenceLine y={QBER_THRESHOLD_SECURE} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
          <Area type="monotone" dataKey="qber" stroke="#6366f1" fill="url(#qberGradient)" strokeWidth={2} dot={{ r: 2, fill: '#6366f1' }} />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-3 text-[9px] font-semibold text-slate-400 mt-1">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-indigo-500" /> QBER
        </span>
        <span className="flex items-center gap-1">
          <span className="w-6 h-px bg-amber-500" /> Secure ({'≤'}5%)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-6 h-px bg-red-500" /> Abort ({'>'}11%)
        </span>
      </div>
    </div>
  )
}

export default function QBERDashboard({ userEmail, targetPeer, onRefresh }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [noiseLevel, setNoiseLevel] = useState(0)
  const [showNoiseControl, setShowNoiseControl] = useState(false)
  const [history, setHistory] = useState([])
  const historyRef = useRef([])

  const fetchQBER = useCallback(async () => {
    if (!userEmail) return
    setLoading(true)
    try {
      const res = await getQBERStats(userEmail, targetPeer)
      const data = res.data
      setStats(data)
      setLastUpdated(new Date())

      const now = new Date()
      const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      const adjusted = Math.min(25, data.qber_percent + noiseLevel)
      const point = { time: timeLabel, qber: adjusted, keys: data.available_keys }
      historyRef.current = [...historyRef.current.slice(-19), point]
      setHistory([...historyRef.current])
    } catch (err) {
      console.error('QBER fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [userEmail, targetPeer, noiseLevel])

  useEffect(() => {
    fetchQBER()
    const interval = setInterval(fetchQBER, 15000)
    return () => clearInterval(interval)
  }, [fetchQBER])

  if (!stats) {
    return (
      <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl p-5 border border-white/60 dark:border-[#1e3a5f] shadow-sm">
        <div className="flex items-center gap-3 text-slate-400">
          <Activity className="w-5 h-5 animate-pulse" />
          <span className="text-sm font-medium">Loading QBER metrics...</span>
        </div>
      </div>
    )
  }

  const adjustedQber = Math.min(25, stats.qber_percent + noiseLevel)

  return (
    <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/50 dark:border-[#1e3a5f]/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${stats.eavesdrop_detected ? 'bg-red-100 dark:bg-red-900/40' : 'bg-emerald-100 dark:bg-emerald-900/40'}`}>
            {stats.eavesdrop_detected
              ? <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
              : <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            }
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">QKD Channel Monitor</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Quantum Bit Error Rate & Key Rate</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md border ${
            stats.channel_status === 'secure'
              ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800/40'
              : stats.channel_status === 'noisy'
                ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800/40'
                : 'text-red-600 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800/40'
          }`}>
            {stats.channel_status === 'secure' && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
            {stats.channel_status === 'compromised' && <XCircle className="w-3 h-3 inline mr-1" />}
            {stats.channel_status.toUpperCase()}
          </span>
          <button
            onClick={() => setShowNoiseControl(!showNoiseControl)}
            className={`p-1.5 rounded-lg transition ${showNoiseControl ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400'}`}
            title="Channel noise simulation"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={fetchQBER}
            disabled={loading}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Refresh QBER"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-400 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Noise Control Slider */}
      {showNoiseControl && (
        <div className="px-5 py-3 border-b border-white/50 dark:border-[#1e3a5f]/60 bg-blue-50/30 dark:bg-blue-900/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300">Channel Noise Simulation</span>
            <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400">+{noiseLevel}% noise</span>
          </div>
          <input
            type="range"
            min="0"
            max="20"
            step="0.5"
            value={noiseLevel}
            onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-blue-200 dark:bg-blue-800 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <div className="flex justify-between text-[8px] text-blue-400 mt-1 font-mono">
            <span>0% (clean)</span>
            <span>5% (typical fiber)</span>
            <span>11% (threshold)</span>
            <span>20% (noisy)</span>
          </div>
          <p className="text-[9px] text-blue-500/70 dark:text-blue-400/70 mt-1.5">
            Simulates additional channel noise (fiber imperfections, detector dark counts, background light).
            Real QKD systems operate at 2-5% QBER in typical conditions.
          </p>
        </div>
      )}

      {/* QBER Gauge + Stats */}
      <div className="p-5">
        <div className="flex items-center gap-6">
          <GaugeRing value={adjustedQber} />
          <div className="flex-1 grid grid-cols-2 gap-2.5">
            <MetricCard icon={Key} label="Available" value={stats.available_keys} color="text-blue-500" />
            <MetricCard icon={LockKeyhole} label="Consumed" value={stats.consumed_keys} color="text-purple-500" />
            <MetricCard icon={Radio} label="Key Rate" value={`${(stats.key_rate_bps / 1000).toFixed(0)}`} unit="kbps" color="text-cyan-500" />
            <MetricCard icon={Zap} label="Final Key" value={stats.final_key_bits} unit="bits" color="text-amber-500" />
          </div>
        </div>

        {/* Key Rate Chart */}
        <div className="mt-4">
          <KeyRateChart qber={adjustedQber} />
        </div>

        {/* Live History Chart */}
        <div className="mt-3">
          <LiveHistoryChart history={history} />
        </div>

        {/* Privacy Amplification */}
        <div className="mt-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-700/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <TrendingDown className="w-3 h-3" /> Privacy Amplification
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              {stats.sifted_key_bits.toLocaleString()} → {stats.final_key_bits} bits
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-700"
              style={{ width: `${Math.max(2, (stats.final_key_bits / Math.max(stats.sifted_key_bits, 1)) * 100)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 font-medium">
            SHA-256 hash compression eliminates {stats.privacy_amplification_bits.toLocaleString()} bits of potential Eve information
          </p>
        </div>

        {/* Eavesdrop Alert */}
        {stats.eavesdrop_detected && (
          <div className="mt-3 bg-red-50/80 dark:bg-red-900/20 border border-red-200/60 dark:border-red-800/40 rounded-xl p-3 flex items-start gap-2.5 animate-pulse">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-red-700 dark:text-red-300">Eavesdropping Detected</p>
              <p className="text-[10px] text-red-600/80 dark:text-red-400/80 mt-0.5">
                QBER exceeds {QBER_THRESHOLD_NOISY}% threshold. An eavesdropper (Eve) may be intercepting the quantum channel.
                Key exchange should be terminated and the channel re-established.
              </p>
            </div>
          </div>
        )}

        {/* Threshold Legend */}
        <div className="mt-3 flex items-center gap-4 text-[9px] font-semibold text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            0-{QBER_THRESHOLD_SECURE}% Secure
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            {QBER_THRESHOLD_SECURE}-{QBER_THRESHOLD_NOISY}% Noisy
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            &gt;{QBER_THRESHOLD_NOISY}% Compromised
          </span>
        </div>

        {lastUpdated && (
          <p className="text-[9px] text-slate-300 dark:text-slate-600 mt-2 font-mono">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  )
}
