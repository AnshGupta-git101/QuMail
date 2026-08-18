import React, { useState } from 'react'
import {
  Plus, Inbox, Send, FileText, Atom, Star, Trash2, AlertOctagon,
  ChevronDown, ChevronRight, PanelLeftClose, PanelLeft, Zap, Key,
  Shield, Activity, Radio, Lock, BookOpen, Play, Cpu,
} from 'lucide-react'

const QUANTUM_PAGES = [
  { id: 'demo-mode', label: 'Demo Mode', icon: Play },
  { id: 'architecture', label: 'Architecture', icon: Cpu },
  { id: 'security-overview', label: 'Security Overview', icon: Shield },
  { id: 'qber-dashboard', label: 'QBER Dashboard', icon: Activity },
  { id: 'bb84-trace', label: 'BB84 Protocol', icon: Radio },
  { id: 'crypto-comparison', label: 'Crypto Comparison', icon: Lock },
  { id: 'security-proofs', label: 'Security Proofs', icon: BookOpen },
]

export default function Sidebar({
  activeFolder,
  onSelectFolder,
  unreadCount,
  kmStatus,
  onCompose,
  collapsed,
  onToggleCollapse,
  onOpenTelemetry,
  activeQuantumPage,
  onSelectQuantumPage,
  starredCount = 0,
  spamCount = 0,
  trashCount = 0,
}) {
  const [isFoldersOpen, setIsFoldersOpen] = useState(true)

  const folderItems = [
    { id: 'inbox', label: 'Inbox', icon: Inbox, badge: unreadCount },
    { id: 'starred', label: 'Starred', icon: Star, badge: starredCount },
    { id: 'sent', label: 'Sent Items', icon: Send },
    { id: 'drafts', label: 'Drafts', icon: FileText },
    { id: 'spam', label: 'Spam', icon: AlertOctagon, badge: spamCount },
    { id: 'bin', label: 'Bin', icon: Trash2, badge: trashCount },
  ]

  const available = kmStatus?.available_keys ?? 0
  const total = kmStatus?.total_keys ?? available
  const usedPct = total > 0 ? Math.round(((total - available) / total) * 100) : 0

  return (
    <aside
      className={`glass-panel border-r border-white/60 flex flex-col shrink-0 h-screen overflow-y-auto overflow-x-hidden sticky top-0 transition-all duration-300 ease-in-out ${
        collapsed ? 'w-[72px] p-3' : 'w-72 p-5'
      }`}
    >
      {/* ── Top: Brand + Collapse ── */}
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} mb-5`}>
        <div className={`flex items-center gap-3 ${collapsed ? '' : ''}`}>
          {/* QuMail Logo — abstract quantum envelope */}
          <div className="w-10 h-10 flex-shrink-0 relative">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 drop-shadow-md">
              <defs>
                <linearGradient id="qm-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="50%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#9333ea" />
                </linearGradient>
                <linearGradient id="qm-orbit" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#05BFFD" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
              {/* Envelope body */}
              <rect x="4" y="12" width="32" height="21" rx="3.5" fill="url(#qm-grad)" />
              {/* Envelope flap */}
              <path d="M4 15.5L20 25L36 15.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />
              {/* Quantum orbit ring — tilted ellipse */}
              <ellipse cx="20" cy="18" rx="13" ry="5" transform="rotate(-25 20 18)" stroke="url(#qm-orbit)" strokeWidth="1.4" fill="none" opacity="0.75" />
              {/* Quantum dot / particle */}
              <circle cx="28" cy="11.5" r="2.5" fill="#05BFFD">
                <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
          {!collapsed && (
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-bold text-slate-800 tracking-tight sidebar-brand-title">Qu<span className="text-blue-600">Mail</span></h1>
              <span className="bg-blue-100 text-blue-700 text-[8px] font-mono px-1 py-0.5 rounded font-bold tracking-wider">
                QKD
              </span>
            </div>
          )}
        </div>
        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex items-center justify-center rounded-lg transition-all duration-200 text-slate-400 hover:text-slate-700 hover:bg-white/60 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#0f2137] ${
            collapsed ? 'w-9 h-9 mt-3' : 'w-8 h-8'
          }`}
        >
          {collapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* ── Compose ── */}
      {collapsed ? (
        <button
          onClick={onCompose}
          title="Compose new email"
          className="w-10 h-10 flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-[0.96] mb-5"
        >
          <Plus className="w-5 h-5" />
        </button>
      ) : (
        <button
          onClick={onCompose}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2.5 px-4 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] mb-5"
        >
          <Plus className="w-4 h-4" />
          <span>Compose</span>
        </button>
      )}

      {/* ── Folder Section Label ── */}
      {!collapsed && (
        <div
          className="flex items-center justify-between px-2 mb-2 cursor-pointer select-none group"
          onClick={() => setIsFoldersOpen(!isFoldersOpen)}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono sidebar-nav-label group-hover:text-slate-600 transition">
            Mailbox
          </p>
          {isFoldersOpen ? (
            <ChevronDown className="w-3 h-3 text-slate-400" />
          ) : (
            <ChevronRight className="w-3 h-3 text-slate-400" />
          )}
        </div>
      )}

      {/* ── Folder Nav ── */}
      <nav className={`flex-1 ${collapsed ? 'space-y-1' : ''}`}>
        <div className={`${collapsed ? 'space-y-1' : `space-y-1 transition-all duration-200 overflow-hidden ${isFoldersOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}`}>
          {folderItems.map((item) => {
            const Icon = item.icon
            const isActive = activeFolder === item.id

            if (collapsed) {
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectFolder(item.id)}
                  title={`${item.label}${item.badge > 0 ? ` (${item.badge})` : ''}`}
                  className={`sidebar-nav-button w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 relative mx-auto ${
                    isActive
                      ? 'active bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-md shadow-purple-500/20'
                      : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-white' : ''}`} />
                  {item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#0c1a3a]">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              )
            }

            return (
              <button
                key={item.id}
                onClick={() => onSelectFolder(item.id)}
                className={`sidebar-nav-button w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'active bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-purple-500/20 font-semibold'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 font-medium'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="text-[13px]">{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span className={`text-[10px] font-mono min-w-[20px] text-center px-1.5 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>

      {/* ── Quantum Lab Section ── */}
      {!collapsed && (
        <div className="mt-4 pt-4 border-t border-slate-200/60 sidebar-divider">
          <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono sidebar-nav-label mb-2">
            Quantum Lab
          </p>
          <div className="space-y-1">
            <button
              onClick={() => onSelectQuantumPage('qkd-demo')}
              className={`sidebar-nav-button w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-medium ${
                activeQuantumPage === 'qkd-demo'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20'
                  : 'text-slate-600 hover:bg-purple-50 hover:text-purple-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Atom className={`w-4 h-4 ${activeQuantumPage === 'qkd-demo' ? 'text-white' : 'text-purple-500'}`} />
                <span className="text-[13px]">QKD Demo</span>
              </div>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                activeQuantumPage === 'qkd-demo' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-600'
              }`}>
                BB84
              </span>
            </button>
            {QUANTUM_PAGES.map((item) => {
              const Icon = item.icon
              const isActive = activeQuantumPage === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectQuantumPage(item.id)}
                  className={`sidebar-nav-button w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200 font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-purple-500/20'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="text-[13px]">{item.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
      {collapsed && (
        <div className="mt-3 space-y-1">
          <button
            onClick={() => onSelectQuantumPage('qkd-demo')}
            title="QKD Demo (BB84)"
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all mx-auto ${
              activeQuantumPage === 'qkd-demo'
                ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-500 hover:bg-purple-50 hover:text-purple-700'
            }`}
          >
            <Atom className="w-[18px] h-[18px] text-purple-500" />
          </button>
          {QUANTUM_PAGES.map((item) => {
            const Icon = item.icon
            const isActive = activeQuantumPage === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSelectQuantumPage(item.id)}
                title={item.label}
                className={`sidebar-nav-button w-10 h-10 flex items-center justify-center rounded-xl transition-all mx-auto ${
                  isActive
                    ? 'active bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-md shadow-purple-500/20'
                    : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-white' : ''}`} />
              </button>
            )
          })}
        </div>
      )}

      {/* ── Key Bank Widget ── */}
      <div className={`mt-auto ${collapsed ? 'pt-3 flex justify-center' : 'pt-4'}`}>
        {!collapsed ? (
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 text-white rounded-xl p-4 shadow-lg border border-purple-500/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-50 pointer-events-none" />

            <div className="flex items-center justify-between mb-2.5 relative z-10">
              <div className="flex items-center gap-1.5 text-purple-200 font-semibold text-xs">
                <Zap className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span>Key Bank</span>
              </div>
              <span className="text-[9px] bg-purple-800/80 text-purple-300 px-1.5 py-0.5 rounded font-mono uppercase relative z-10">
                {kmStatus?.km_mode || 'Sim'}
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px] mb-2 relative z-10">
              <span className="text-purple-300">Keys:</span>
              <span className="font-mono font-bold text-purple-100">
                {kmStatus ? `${available} / ${total}` : '0 / 0'}
              </span>
            </div>

            {kmStatus && total > 0 && (
              <div className="mb-3 relative z-10">
                <div className="w-full bg-purple-950/50 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-purple-400 to-blue-400 h-full transition-all duration-500"
                    style={{ width: `${Math.min(usedPct, 100)}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={onOpenTelemetry}
              className="w-full py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all border border-white/10 relative z-10"
            >
              <Key className="w-3 h-3" />
              <span>Telemetry</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenTelemetry}
            title="Key Bank Telemetry"
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-purple-900 to-indigo-900 text-purple-300 hover:text-white shadow-md transition-all"
          >
            <Zap className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  )
}
