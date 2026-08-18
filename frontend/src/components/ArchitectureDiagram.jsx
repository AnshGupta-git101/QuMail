import { useState } from 'react'
import {
  Cpu, Database, Lock, Key, Send, Mail, Shield, Radio,
  Globe, Server, ArrowRight, ArrowDown, Zap, Eye,
} from 'lucide-react'

const NODES = [
  { id: 'alice', label: 'Alice', sublabel: 'Sender', icon: Send, x: 5, y: 20, color: 'from-blue-500 to-blue-600', textColor: 'text-blue-100' },
  { id: 'photon', label: 'Quantum Channel', sublabel: 'BB84 Photons', icon: Radio, x: 30, y: 5, color: 'from-purple-500 to-violet-600', textColor: 'text-purple-100' },
  { id: 'bob', label: 'Bob', sublabel: 'Receiver', icon: Mail, x: 55, y: 20, color: 'from-emerald-500 to-emerald-600', textColor: 'text-emerald-100' },
  { id: 'eve', label: 'Eve', sublabel: 'Eavesdropper', icon: Eye, x: 30, y: 35, color: 'from-red-500 to-rose-600', textColor: 'text-red-100' },
  { id: 'km', label: 'Key Manager', sublabel: 'MockKeyManager', icon: Key, x: 5, y: 50, color: 'from-amber-500 to-orange-600', textColor: 'text-amber-100' },
  { id: 'encrypt', label: 'Encryption Service', sublabel: 'L1/L2/L3', icon: Lock, x: 30, y: 65, color: 'from-indigo-500 to-indigo-600', textColor: 'text-indigo-100' },
  { id: 'backend', label: 'FastAPI Backend', sublabel: 'REST API', icon: Server, x: 55, y: 50, color: 'from-cyan-500 to-cyan-600', textColor: 'text-cyan-100' },
  { id: 'db', label: 'SQLite DB', sublabel: 'Email Store', icon: Database, x: 80, y: 50, color: 'from-slate-500 to-slate-600', textColor: 'text-slate-100' },
  { id: 'frontend', label: 'React Frontend', sublabel: 'Vite + Tailwind', icon: Globe, x: 80, y: 20, color: 'from-teal-500 to-teal-600', textColor: 'text-teal-100' },
]

const ARROWS = [
  { from: 'alice', to: 'photon', label: 'Prepares qubits', dashed: true },
  { from: 'photon', to: 'bob', label: 'Measures', dashed: true },
  { from: 'photon', to: 'eve', label: 'Intercepts', dashed: true, danger: true },
  { from: 'alice', to: 'km', label: 'Reserve key' },
  { from: 'km', to: 'encrypt', label: 'Key material' },
  { from: 'alice', to: 'encrypt', label: 'Plaintext body' },
  { from: 'encrypt', to: 'backend', label: 'Encrypted envelope' },
  { from: 'backend', to: 'db', label: 'Store' },
  { from: 'frontend', to: 'backend', label: 'API calls' },
  { from: 'bob', to: 'km', label: 'Consume key' },
]

function ArchNode({ node, isHighlighted, onHover }) {
  const Icon = node.icon
  return (
    <div
      className={`absolute cursor-pointer transition-all duration-300 ${isHighlighted ? 'scale-110 z-20' : 'z-10 hover:scale-105'}`}
      style={{ left: `${node.x}%`, top: `${node.y}%`, transform: 'translate(-50%, -50%)' }}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
    >
      <div className={`bg-gradient-to-br ${node.color} rounded-xl px-3 py-2.5 shadow-lg border border-white/20 min-w-[100px] ${
        isHighlighted ? 'ring-2 ring-white/50 shadow-xl' : ''
      }`}>
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${node.textColor}`} />
          <div>
            <div className="text-[11px] font-bold text-white leading-tight">{node.label}</div>
            <div className="text-[9px] text-white/60 font-medium">{node.sublabel}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ArchitectureDiagram() {
  const [hoveredNode, setHoveredNode] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  const pipelineSteps = [
    { step: '1', label: 'QKD Key Exchange', desc: 'BB84 protocol generates shared secret key', icon: Radio, color: 'text-purple-400' },
    { step: '2', label: 'Key Reservation', desc: 'Key reserved for encryption (atomic operation)', icon: Key, color: 'text-amber-400' },
    { step: '3', label: 'Body Encryption', desc: 'L2: AES-256-GCM / L3: OTP-XOR', icon: Lock, color: 'text-indigo-400' },
    { step: '4', label: 'Envelope Creation', desc: 'Version, algorithm, nonce, ciphertext packaged', icon: Mail, color: 'text-cyan-400' },
    { step: '5', label: 'Transmission', desc: 'REST API delivers encrypted envelope', icon: Send, color: 'text-blue-400' },
    { step: '6', label: 'Decryption', desc: 'Key consumed, body decrypted, authenticity verified', icon: Shield, color: 'text-emerald-400' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-4 py-1.5 mb-4">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-cyan-400">System Architecture</span>
        </div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-2">QuMail Architecture</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          End-to-end quantum-secured email pipeline. Hover over components to see connections.
        </p>
      </div>

      {/* Architecture Diagram */}
      <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-white/50 dark:border-[#1e3a5f]/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-bold text-slate-800 dark:text-white">Component Map</span>
          </div>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
          >
            {showDetails ? 'Hide Details' : 'Show Details'}
          </button>
        </div>

        <div className="relative" style={{ height: 420 }}>
          {/* SVG Arrows */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {ARROWS.map((arrow, i) => {
              const from = NODES.find(n => n.id === arrow.from)
              const to = NODES.find(n => n.id === arrow.to)
              if (!from || !to) return null
              const isHighlighted = hoveredNode === arrow.from || hoveredNode === arrow.to
              return (
                <line
                  key={i}
                  x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke={arrow.danger ? '#ef4444' : isHighlighted ? '#6366f1' : '#94a3b8'}
                  strokeWidth={isHighlighted ? 0.4 : 0.2}
                  strokeDasharray={arrow.dashed ? '1,0.5' : 'none'}
                  opacity={isHighlighted ? 1 : 0.5}
                />
              )
            })}
          </svg>

          {/* Nodes */}
          {NODES.map(node => (
            <ArchNode
              key={node.id}
              node={node}
              isHighlighted={hoveredNode === node.id}
              onHover={setHoveredNode}
            />
          ))}
        </div>

        {/* Details panel */}
        {showDetails && (
          <div className="px-5 py-4 border-t border-white/50 dark:border-[#1e3a5f]/60 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {NODES.map(node => {
                const Icon = node.icon
                return (
                  <div key={node.id} className="flex items-start gap-2 p-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/40">
                    <Icon className={`w-4 h-4 mt-0.5 ${node.textColor.replace('text-', 'text-').replace('-100', '-500')}`} />
                    <div>
                      <div className="text-[11px] font-bold text-slate-800 dark:text-white">{node.label}</div>
                      <div className="text-[9px] text-slate-400">{node.sublabel}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Encryption Pipeline */}
      <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-white/50 dark:border-[#1e3a5f]/60">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-bold text-slate-800 dark:text-white">Encryption Pipeline</span>
          </div>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {pipelineSteps.map((s, i) => {
              const Icon = s.icon
              return (
                <div key={i} className="text-center relative">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/40 flex items-center justify-center mx-auto mb-2">
                    <Icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-white mb-0.5">{s.label}</div>
                  <div className="text-[9px] text-slate-400 leading-snug">{s.desc}</div>
                  {i < pipelineSteps.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 absolute -right-2 top-4 hidden lg:block" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="bg-white/70 dark:bg-[#0a1628]/80 rounded-2xl border border-white/60 dark:border-[#1e3a5f] shadow-sm p-5">
        <div className="text-sm font-bold text-slate-800 dark:text-white mb-3">Technology Stack</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Frontend', items: ['React 18', 'Vite 5', 'Tailwind CSS', 'Recharts'] },
            { label: 'Backend', items: ['FastAPI', 'Python 3.12', 'SQLite', 'cryptography lib'] },
            { label: 'Security', items: ['AES-256-GCM', 'HKDF-SHA256', 'OTP-XOR', 'BB84 QKD'] },
            { label: 'Deployment', items: ['Docker', 'Railway', 'Vercel', 'CI/CD Ready'] },
          ].map((col, i) => (
            <div key={i} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-200/60 dark:border-slate-700/40">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{col.label}</div>
              {col.items.map((item, j) => (
                <div key={j} className="text-[11px] text-slate-600 dark:text-slate-300 font-medium py-0.5">{item}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
