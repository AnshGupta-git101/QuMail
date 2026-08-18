import React, { useEffect } from 'react'
import {
  X, Shield, Zap, Key, Mail, LogOut, Moon, Sun, User,
  CheckCircle, Activity, Lock,
} from 'lucide-react'

export default function ProfileModal({ isOpen, onClose, userEmail, kmStatus, theme, toggleTheme, onLogout }) {
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const available = kmStatus?.available_keys ?? 0
  const used = kmStatus?.used_keys ?? 0
  const total = kmStatus?.total_keys ?? available
  const avatar = userEmail ? userEmail.charAt(0).toUpperCase() : 'U'
  const isDemo = userEmail?.includes('@example.com')

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/50 animate-fadeIn relative">
        {/* Header gradient */}
        <div className="h-28 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNiI+PHBhdGggZD0iTTM2IDM0djItSDJ2LTJoMzRtMC04djItSDJ2MmgzNG0wLThWMmgtMnY0aDJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-purple-500/30 ring-4 ring-white">
              {avatar}
            </div>
          </div>
        </div>

        <div className="pt-14 pb-6 px-6 space-y-5">
          {/* Name & email */}
          <div className="text-center">
            <h3 className="text-lg font-bold text-slate-800">{userEmail}</h3>
            <div className="flex items-center justify-center gap-2 mt-1">
              {isDemo && (
                <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Demo Account
                </span>
              )}
              <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Active
              </span>
            </div>
          </div>

          {/* Security stats */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
              <Shield className="w-5 h-5 text-blue-600 mx-auto mb-1" />
              <p className="text-lg font-black text-blue-800">{kmStatus?.km_mode === 'simulated' ? 'QKD' : 'QKD'}</p>
              <p className="text-[9px] text-blue-600 font-bold uppercase">Mode</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-3 text-center border border-purple-100">
              <Key className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <p className="text-lg font-black text-purple-800">{available}</p>
              <p className="text-[9px] text-purple-600 font-bold uppercase">Keys Left</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
              <Activity className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <p className="text-lg font-black text-emerald-800">{used}</p>
              <p className="text-[9px] text-emerald-600 font-bold uppercase">Consumed</p>
            </div>
          </div>

          {/* Key bank info */}
          {kmStatus && total > 0 && (
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span>Key Bank ({kmStatus.peer_id || 'peer'})</span>
                <span className="font-mono text-slate-800">{used}/{total}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-full transition-all"
                  style={{ width: `${total > 0 ? (used / total) * 100 : 0}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 font-medium">
                {kmStatus.key_size_bytes || 1024} bytes per key · {total - available} keys consumed
              </p>
            </div>
          )}

          {/* Settings */}
          <div className="space-y-2">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition text-sm font-medium text-slate-700"
            >
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                <span>Appearance</span>
              </div>
              <span className="text-xs text-slate-400 font-semibold">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>

            <button
              onClick={() => { onClose(); onLogout() }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-100 transition text-sm font-medium text-red-700"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
