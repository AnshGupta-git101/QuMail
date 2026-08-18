import React from 'react'
import { Shield, Zap, RefreshCw, Lock, AlertTriangle, CheckCircle, Inbox as InboxIcon, Tag, Filter, Star, Trash2, AlertOctagon } from 'lucide-react'

const LEVEL_FILTERS = [
  { id: 'all', label: 'All', activeBg: 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm' },
  { id: '1', label: 'L1', activeBg: 'bg-slate-500 text-white shadow-sm' },
  { id: '2', label: 'L2', activeBg: 'bg-purple-600 text-white shadow-sm' },
  { id: '3', label: 'L3', activeBg: 'bg-emerald-600 text-white shadow-sm' },
]

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'primary', label: 'Primary' },
  { id: 'social', label: 'Social' },
  { id: 'promotion', label: 'Promo' },
  { id: 'updates', label: 'Updates' },
]

const CATEGORY_COLORS = {
  primary: 'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-900/25 dark:text-blue-300 dark:border-blue-800/50',
  social: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-900/25 dark:text-sky-300 dark:border-sky-800/50',
  promotion: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-900/25 dark:text-amber-300 dark:border-amber-800/50',
  updates: 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700/50',
}

function inferCategory(email) {
  const subj = (email.subject || '').toLowerCase()
  if (subj.match(/deal|offer|sale|discount|coupon|promo|free|shop|buy|price/)) return 'promotion'
  if (subj.match(/social|friend|follow|like|comment|mention|group|invite|party|birthday/)) return 'social'
  if (subj.match(/update|notification|security|alert|verify|password|account|confirm|receipt|invoice|shipping|order|subscribe|unsubscribe|reset|welcome|digest/)) return 'updates'
  return 'primary'
}

export default function EmailList({
  emails,
  selectedEmail,
  onSelectEmail,
  onRefresh,
  loading,
  searchQuery,
  activeLevelFilter,
  setActiveLevelFilter,
  activeCategoryFilter,
  setActiveCategoryFilter,
  starredIds = [],
  trashedIds = [],
  spamIds = [],
  onToggleStar,
  onMoveToTrash,
  onMoveToSpam,
  onRestoreFromTrash,
  onRestoreFromSpam,
  folderLabel = 'Inbox',
}) {
  const filteredEmails = emails.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.from_.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.to || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.preview.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesLevel =
      activeLevelFilter === 'all' || String(item.security_level) === activeLevelFilter

    const cat = inferCategory(item)
    const matchesCategory =
      activeCategoryFilter === 'all' || cat === activeCategoryFilter

    return matchesSearch && matchesLevel && matchesCategory
  })

  const SkeletonRow = () => (
    <div className="p-4 animate-pulse border-b border-white/20">
      <div className="flex items-center justify-between mb-2">
        <div className="h-3 w-28 bg-slate-300/50 rounded" />
        <div className="h-2.5 w-10 bg-slate-300/50 rounded" />
      </div>
      <div className="h-3.5 w-3/4 bg-slate-300/50 rounded mb-2" />
      <div className="h-3 w-full bg-slate-200/50 rounded mb-2" />
      <div className="h-3 w-2/3 bg-slate-200/50 rounded" />
    </div>
  )

  return (
    <div className="w-full glass-panel border-r border-white/60 flex flex-col h-full backdrop-blur-md">
      {/* ── Filter Bar (sticky) ── */}
      <div className="shrink-0 border-b border-white/40">
        {/* Title Row */}
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 dark:text-white text-[15px] tracking-tight">{folderLabel}</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-semibold bg-white/40 dark:bg-[#0f2137] px-2 py-0.5 rounded-full">
              {filteredEmails.length}
            </span>
            <button
              onClick={onRefresh}
              disabled={loading}
              title="Refresh"
              className="p-1.5 hover:bg-white/80 dark:hover:bg-[#0f2137] rounded-lg text-slate-500 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filter Chips — single compact row */}
        <div className="px-4 pb-2.5 flex items-center gap-1 overflow-x-auto custom-scrollbar">
          {/* Level */}
          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 font-mono mr-0.5 shrink-0">Lvl</span>
          {LEVEL_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveLevelFilter(f.id)}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all shrink-0 ${
                activeLevelFilter === f.id
                  ? f.activeBg
                  : 'text-slate-400 hover:text-slate-600 hover:bg-white/50 dark:hover:bg-[#0f2137]'
              }`}
            >
              {f.label}
            </button>
          ))}

          <div className="w-px h-4 bg-slate-200/60 dark:bg-slate-700/50 mx-1 shrink-0" />

          {/* Category */}
          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 font-mono mr-0.5 shrink-0">Type</span>
          {CATEGORY_FILTERS.map((f) => {
            const active = activeCategoryFilter === f.id
            return (
              <button
                key={f.id}
                onClick={() => setActiveCategoryFilter(f.id)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all shrink-0 ${
                  active
                    ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-white/50 dark:hover:bg-[#0f2137]'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Email Cards ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {loading && filteredEmails.length === 0 ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : filteredEmails.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full opacity-60">
            <div className="w-14 h-14 bg-white/50 dark:bg-[#0f2137] rounded-2xl flex items-center justify-center mb-3 border border-white/60 dark:border-[#1e3a5f] shadow-sm">
              <InboxIcon className="w-7 h-7 text-slate-400" />
            </div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No messages</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[180px]">
              {searchQuery ? 'Try a different search.' : `Your ${folderLabel.toLowerCase()} is empty.`}
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {filteredEmails.map((item) => {
              const isSelected = selectedEmail?.id === item.id
              const isL2 = item.security_level === 2
              const isL3 = item.security_level === 3
              const cat = inferCategory(item)

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectEmail(item)}
                  className={`glass-row p-3 rounded-xl cursor-pointer transition-all relative border group ${
                    isSelected
                      ? 'bg-white/90 dark:bg-[#0f2137] border-blue-400 dark:border-blue-600 shadow-md shadow-blue-500/10'
                      : 'border-transparent hover:border-blue-200/60 dark:hover:border-blue-800/40 hover:bg-white/70 dark:hover:bg-[#0f2137]/60'
                  }`}
                >
                  {/* Top: sender + date */}
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {onToggleStar && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onToggleStar(item.id) }}
                          className="shrink-0 p-0.5 rounded hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition"
                          title={starredIds.includes(item.id) ? 'Unstar' : 'Star'}
                        >
                          <Star className={`w-3.5 h-3.5 ${starredIds.includes(item.id) ? 'text-yellow-500 fill-yellow-400' : 'text-slate-300 dark:text-slate-600'}`} />
                        </button>
                      )}
                      <span className={`font-bold text-[12px] truncate max-w-[200px] ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'}`}>
                        {folderLabel === 'Sent Items' ? `To: ${item.to || item.from_}` : item.from_}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                      <span className={`text-[10px] font-semibold ${isSelected ? 'text-blue-500' : 'text-slate-400'}`}>
                        {item.date}
                      </span>
                      {onMoveToTrash && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onMoveToTrash(item.id) }}
                          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition opacity-0 group-hover:opacity-100 hover:!opacity-100"
                          title="Move to Trash"
                          style={{ opacity: isSelected ? 1 : undefined }}
                        >
                          <Trash2 className="w-3 h-3 text-red-400 hover:text-red-600" />
                        </button>
                      )}
                      {onMoveToSpam && folderLabel !== 'Sent Items' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onMoveToSpam(item.id) }}
                          className="p-1 rounded hover:bg-orange-100 dark:hover:bg-orange-900/30 transition opacity-0 group-hover:opacity-100 hover:!opacity-100"
                          title="Move to Spam"
                          style={{ opacity: isSelected ? 1 : undefined }}
                        >
                          <AlertOctagon className="w-3 h-3 text-orange-400 hover:text-orange-600" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Subject */}
                  <h4 className="text-[13px] font-bold text-slate-800 dark:text-slate-100 truncate mb-0.5">{item.subject}</h4>

                  {/* Preview */}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mb-2 font-medium">
                    {item.preview}
                  </p>

                  {/* Badges row */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {isL2 && (
                      <span className="inline-flex items-center gap-0.5 bg-purple-100/80 border border-purple-200/80 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800/50 text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded">
                        <Lock className="w-2.5 h-2.5" />
                        AES
                      </span>
                    )}
                    {isL3 && (
                      <span className="inline-flex items-center gap-0.5 bg-emerald-100/80 border border-emerald-200/80 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/50 text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded">
                        <Zap className="w-2.5 h-2.5" />
                        OTP
                      </span>
                    )}
                    {item.security_level === 1 && (
                      <span className="inline-flex items-center gap-0.5 bg-slate-100/80 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400 text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded border border-slate-200/80 dark:border-slate-700/50">
                        <Shield className="w-2.5 h-2.5" />
                        L1
                      </span>
                    )}

                    <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded border ${CATEGORY_COLORS[cat]}`}>
                      {cat}
                    </span>

                    {item.decryption_status === 'verified' && (
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5 ml-auto">
                        <CheckCircle className="w-2.5 h-2.5" />
                        OK
                      </span>
                    )}
                    {item.decryption_status === 'key_not_found' && (
                      <span className="text-[9px] text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5 ml-auto">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        No Key
                      </span>
                    )}
                    {item.decryption_status === 'failed' && (
                      <span className="text-[9px] text-rose-600 dark:text-rose-400 font-bold flex items-center gap-0.5 ml-auto">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Tampered
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
