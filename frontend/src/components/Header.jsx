import React, { useState, useRef, useEffect } from 'react'
import { Search, LogOut, User, X, Menu, Moon, Sun, ChevronDown, ArrowLeftRight } from 'lucide-react'

export default function Header({
  userEmail,
  kmStatus,
  searchQuery,
  setSearchQuery,
  onToggleSidebar,
  onOpenTelemetry,
  onLogout,
  theme,
  toggleTheme,
  onOpenProfile,
  onSwitchAccount,
  savedSessions = {},
}) {
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowAccountMenu(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const otherAccounts = Object.keys(savedSessions).filter((e) => e !== userEmail)

  return (
    <header className="dashboard-header h-14 flex items-center gap-3 px-4 lg:px-6 border-b border-white/60 sticky top-0 z-40 backdrop-blur-xl">
      {/* Mobile hamburger */}
      <button
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
        className="md:hidden p-2 hover:bg-slate-100 rounded-lg transition text-slate-500"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Title */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <h2 className="text-base font-bold text-slate-800 tracking-tight whitespace-nowrap">
          Quantum Stream
        </h2>
        {kmStatus?.km_mode && (
          <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-2 py-0.5 rounded-full font-mono uppercase tracking-widest hidden sm:inline-block">
            {kmStatus.km_mode === 'simulated' ? 'SIM-ACTIVE' : 'QKD-SECURE'}
          </span>
        )}
      </div>

      {/* Search */}
      <div className="hidden md:flex flex-1 max-w-lg mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search emails..."
            className="qumail-search w-full glass-input text-slate-800 placeholder-slate-400 text-sm pl-10 pr-9 py-2 rounded-xl transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 rounded-full transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5 ml-auto">
        {/* Key Bank Status */}
        <button
          onClick={onOpenTelemetry}
          className="cipher-status flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all hover:shadow-sm"
        >
          <div className={`w-2 h-2 rounded-full shrink-0 ${kmStatus ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]' : 'bg-slate-300'}`} />
          <div className="text-left hidden sm:block">
            <p className="text-[9px] font-bold uppercase tracking-wider font-mono leading-none">
              Keys
            </p>
            <p className="text-[11px] font-semibold leading-none mt-0.5">
              {kmStatus ? `${kmStatus.available_keys}/${kmStatus.total_keys ?? kmStatus.available_keys}` : 'Off'}
            </p>
          </div>
        </button>

        <div className="w-px h-5 bg-slate-200/80 mx-0.5 hidden sm:block" />

        {/* Theme */}
        <button
          onClick={toggleTheme}
          title="Toggle theme"
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#0f2137] transition-all"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Profile */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => otherAccounts.length > 0 ? setShowAccountMenu((v) => !v) : onOpenProfile()}
            title="Profile & Settings"
            className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-blue-500/20 ring-2 ring-white dark:ring-[#0c1a3a] hover:scale-105 transition-transform"
          >
            {userEmail ? userEmail.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
          </button>
          {showAccountMenu && otherAccounts.length > 0 && (
            <div className="absolute right-0 top-full mt-1.5 w-56 bg-white dark:bg-[#0c1a3a] rounded-xl shadow-xl border border-gray-200 dark:border-[#1e3a5f] py-1.5 z-50 animate-fadeIn">
              <div className="px-3 py-1.5 border-b border-gray-100 dark:border-[#1e3a5f]">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Switch Account</p>
              </div>
              <div className="p-1.5">
                <div className="px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-white bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-gradient-to-tr from-blue-500 to-purple-500 text-white flex items-center justify-center text-[9px] font-bold">
                    {userEmail.charAt(0).toUpperCase()}
                  </div>
                  <span className="truncate">{userEmail}</span>
                  <span className="text-[9px] text-blue-600 dark:text-blue-400 ml-auto">Active</span>
                </div>
                {otherAccounts.map((email) => (
                  <button
                    key={email}
                    onClick={() => { setShowAccountMenu(false); onSwitchAccount(email) }}
                    className="w-full px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#0f2137] rounded-lg flex items-center gap-2 transition mt-0.5"
                  >
                    <div className="w-5 h-5 rounded bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center text-[9px] font-bold">
                      {email.charAt(0).toUpperCase()}
                    </div>
                    <span className="truncate">{email}</span>
                    <ArrowLeftRight className="w-3 h-3 text-slate-400 ml-auto" />
                  </button>
                ))}
              </div>
              <div className="px-1.5 pt-1 border-t border-gray-100 dark:border-[#1e3a5f]">
                <button
                  onClick={() => { setShowAccountMenu(false); onOpenProfile() }}
                  className="w-full px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 dark:hover:bg-[#0f2137] rounded-lg flex items-center gap-2 transition"
                >
                  <User className="w-3.5 h-3.5" />
                  Profile & Settings
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          title="Sign out"
          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-900/20 transition-all hidden sm:flex items-center justify-center"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
