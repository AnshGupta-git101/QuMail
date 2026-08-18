import React, { useState, useEffect } from 'react'
import {
  Shield, Zap, Lock, CheckCircle, AlertTriangle, Key, Mail,
  Calendar, User, Eye, EyeOff, ArrowUpRight, ArrowLeft, Star, Trash2, AlertOctagon, RotateCcw,
  Reply, Forward,
} from 'lucide-react'

export default function EmailDetail({
  email, onBack,
  isStarred, onToggleStar,
  onMoveToTrash, onMoveToSpam,
  isInTrash, isInSpam, onRestore,
  onReply, onForward,
}) {
  const [showHackerView, setShowHackerView] = useState(false)

  useEffect(() => {
    setShowHackerView(false)
  }, [email])

  if (!email) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 select-none glass-panel m-4 rounded-3xl backdrop-blur-md border border-white/50 dark:border-[#1e3a5f] shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/20 to-transparent dark:from-blue-900/20 dark:via-purple-900/10 pointer-events-none" />
        <div className="text-center text-slate-400 max-w-sm relative z-10">
          <div className="w-20 h-20 bg-white/60 dark:bg-[#0a1628] rounded-full flex items-center justify-center mx-auto mb-4 border border-white/80 dark:border-[#1e3a5f] shadow-sm">
            <Mail className="w-10 h-10 text-slate-300 dark:text-slate-500" />
          </div>
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">No Stream Selected</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Select a transmission from the quantum stream to view its decrypted contents and security signature.
          </p>
        </div>
      </div>
    )
  }

  const isL2 = email.security_level === 2
  const isL3 = email.security_level === 3
  const isSent = Boolean(email.to)
  const canShowHacker = isL2 || isL3

  return (
    <div className="flex-1 flex flex-col min-w-0 glass-panel m-4 rounded-3xl backdrop-blur-md border border-white/60 dark:border-[#1e3a5f] shadow-lg relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-white/10 dark:from-[#0a1628]/40 pointer-events-none" />

      {/* Back Button */}
      {onBack && (
        <div className="px-6 md:px-8 pt-6 pb-2 relative z-10 flex items-center justify-between bg-white/30 dark:bg-[#0a1628]/50 backdrop-blur-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition font-semibold text-sm bg-white/40 dark:bg-[#0f2137]/80 px-3 py-1.5 rounded-lg border border-white/50 dark:border-[#1e3a5f] shadow-sm hover:shadow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Inbox</span>
          </button>
          <div className="flex items-center gap-1">
            {(isInTrash || isInSpam) && onRestore && (
              <button
                onClick={onRestore}
                className="flex items-center gap-1.5 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 transition text-xs font-semibold bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg border border-green-200 dark:border-green-800/40 hover:bg-green-100 dark:hover:bg-green-900/30"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
            )}
            {onToggleStar && (
              <button
                onClick={onToggleStar}
                className="p-1.5 rounded-lg transition hover:bg-yellow-50 dark:hover:bg-yellow-900/20 border border-transparent hover:border-yellow-200 dark:hover:border-yellow-800/40"
                title={isStarred ? 'Unstar' : 'Star'}
              >
                <Star className={`w-4 h-4 ${isStarred ? 'text-yellow-500 fill-yellow-400' : 'text-slate-400 hover:text-yellow-500'}`} />
              </button>
            )}
            {onMoveToSpam && !isInSpam && !isInTrash && (
              <button
                onClick={onMoveToSpam}
                className="flex items-center gap-1.5 text-orange-500 hover:text-orange-600 dark:text-orange-400 transition text-xs font-semibold bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-lg border border-orange-200 dark:border-orange-800/40 hover:bg-orange-100 dark:hover:bg-orange-900/30"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>Spam</span>
              </button>
            )}
            {onMoveToTrash && !isInTrash && (
              <button
                onClick={onMoveToTrash}
                className="flex items-center gap-1.5 text-red-500 hover:text-red-600 dark:text-red-400 transition text-xs font-semibold bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-800/40 hover:bg-red-100 dark:hover:bg-red-900/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Trash</span>
              </button>
            )}
            {!isInTrash && !isInSpam && !isSent && onReply && (
              <button
                onClick={onReply}
                className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition text-xs font-semibold bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800/40 hover:bg-blue-100 dark:hover:bg-blue-900/30"
              >
                <Reply className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            )}
            {!isInTrash && !isInSpam && !isSent && onForward && (
              <button
                onClick={onForward}
                className="flex items-center gap-1.5 text-slate-600 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 transition text-xs font-semibold bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/40 hover:bg-slate-100 dark:hover:bg-slate-800/60"
              >
                <Forward className="w-3.5 h-3.5" />
                <span>Forward</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Subject Header */}
      <div className="px-6 md:px-8 pt-4 pb-6 border-b border-white/50 dark:border-[#1e3a5f]/60 relative z-10 bg-white/30 dark:bg-[#0a1628]/50 backdrop-blur-sm">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4 tracking-tight">{email.subject}</h2>

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-lg shadow-md shadow-blue-500/20 border border-white/20 flex-shrink-0">
              {isSent
                ? (email.to || 'T').charAt(0).toUpperCase()
                : email.from_?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-bold text-[15px] text-slate-800 dark:text-white truncate">
                  {isSent ? email.to || 'Unknown recipient' : email.from_}
                </span>
                {isSent && (
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest bg-blue-100/80 dark:bg-blue-900/40 px-2 py-0.5 rounded-md flex items-center gap-1 border border-blue-200/50 dark:border-blue-700/40">
                    <ArrowUpRight className="w-3 h-3" /> Sent
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{isSent ? `From: ${email.from_}` : 'To: You'}</p>
            </div>
          </div>

          <div className="text-right text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2 bg-white/60 dark:bg-[#0f2137]/80 px-3 py-1.5 rounded-xl border border-white/80 dark:border-[#1e3a5f] shadow-sm">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{email.date}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10">
        {/* Security Verification Banners */}
        <div className="p-6 md:p-8 border-b border-white/30 dark:border-[#1e3a5f]/40">
          {isL2 && (
            <div className="glass-card-l2 rounded-2xl p-5 mb-4 animate-fadeIn">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2.5 font-bold text-sm text-blue-900 dark:text-blue-200">
                  <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span>Level 2 Security — Quantum-Aided AES-256-GCM</span>
                </div>
                <span className="bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-sm shadow-blue-500/20">
                  AES-GCM
                </span>
              </div>
              <p className="text-sm font-medium text-blue-800/80 dark:text-blue-300/80 mb-3">
                This transmission was encrypted using a QKD-derived key material passed through HKDF-SHA256.
              </p>
              {email.key_id && (
                <div className="flex items-center gap-2.5 font-mono text-xs bg-white/60 dark:bg-[#0a1628]/80 p-2.5 rounded-xl border border-blue-200/60 dark:border-blue-800/40 text-blue-900 dark:text-blue-200 overflow-x-auto shadow-sm">
                  <Key className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <span className="font-bold truncate tracking-tight">Key ID: {email.key_id}</span>
                </div>
              )}
            </div>
          )}

          {isL3 && (
            <div className="glass-card-l3 rounded-2xl p-5 mb-4 animate-fadeIn">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2.5 font-bold text-sm text-purple-900 dark:text-purple-200">
                  <div className="p-1.5 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                    <Zap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span>Level 3 Security — One-Time Pad (Perfect Secrecy)</span>
                </div>
                <span className="bg-purple-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-sm shadow-purple-500/20">
                  OTP-XOR
                </span>
              </div>
              <p className="text-sm font-medium text-purple-800/80 dark:text-purple-300/80 mb-3">
                Encrypted using byte-wise XOR with a single-use quantum key. The key has been consumed.
              </p>
              {email.key_id && (
                <div className="flex items-center gap-2.5 font-mono text-xs bg-white/60 dark:bg-[#0a1628]/80 p-2.5 rounded-xl border border-purple-200/60 dark:border-purple-800/40 text-purple-900 dark:text-purple-200 overflow-x-auto shadow-sm">
                  <Key className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                  <span className="font-bold truncate tracking-tight">Key ID: {email.key_id}</span>
                </div>
              )}
            </div>
          )}

          {email.security_level === 1 && (
            <div className="glass-row border border-white/60 dark:border-[#1e3a5f] rounded-2xl p-4 text-slate-800 dark:text-slate-200 text-sm flex items-center justify-between mb-4">
              <div className="flex items-center gap-3 font-semibold">
                <div className="p-1.5 bg-slate-200/60 dark:bg-slate-700/50 rounded-lg">
                  <Shield className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <span>Level 1 — Standard Email (No Quantum Encryption)</span>
              </div>
              <span className="text-[10px] bg-slate-200/50 dark:bg-slate-700/50 px-2 py-1 rounded-lg text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">Standard SMTP</span>
            </div>
          )}

          {/* Decryption Status */}
          {email.decryption_status === 'key_not_found' && (
            <div className="mt-2 bg-amber-50/90 dark:bg-amber-900/30 border border-amber-200/80 dark:border-amber-700/50 text-amber-900 dark:text-amber-300 text-sm font-medium p-4 rounded-xl flex items-center gap-3 shadow-sm">
              <div className="p-1.5 bg-amber-100 dark:bg-amber-900/50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              </div>
              <span>Matching QKD Key not found in your local Key Manager bank.</span>
            </div>
          )}

          {email.decryption_status === 'failed' && (
            <div className="mt-2 bg-rose-50/90 dark:bg-rose-900/30 border border-rose-200/80 dark:border-rose-700/50 text-rose-900 dark:text-rose-300 text-sm font-medium p-4 rounded-xl flex items-center gap-3 shadow-sm">
              <div className="p-1.5 bg-rose-100 dark:bg-rose-900/50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
              </div>
              <span>Decryption Failed: Ciphertext or authentication tag has been tampered with!</span>
            </div>
          )}
        </div>

        {/* Hacker View Toggle */}
        {canShowHacker && email.raw_ciphertext && (
          <div className="px-6 md:px-8 py-4 flex justify-end">
            <button
              onClick={() => setShowHackerView(!showHackerView)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                showHackerView
                  ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900/60 border-rose-200 dark:border-rose-700/50 shadow-sm shadow-rose-500/10'
                  : 'bg-white/80 dark:bg-[#0f2137] text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#162d50] border-white/80 dark:border-[#1e3a5f] shadow-sm'
              }`}
            >
              {showHackerView ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>Show Decrypted Message</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 text-rose-500" />
                  <span>Show Hacker's View</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Message Body */}
        <div className={`px-6 md:px-8 pb-10 flex-1 text-slate-800 dark:text-slate-200 leading-relaxed text-[15px] whitespace-pre-wrap font-sans transition-all duration-300 ${!canShowHacker || !email.raw_ciphertext ? 'pt-6' : ''}`}>
          {showHackerView ? (
            <div className="font-mono text-[13px] leading-relaxed text-rose-600 dark:text-rose-400 break-all bg-rose-50/60 dark:bg-rose-900/20 p-6 rounded-2xl border border-rose-200/60 dark:border-rose-800/40 overflow-x-hidden shadow-inner">
              {email.raw_ciphertext}
            </div>
          ) : email.decryption_status === 'key_not_found' || email.decryption_status === 'failed' ? (
            <div className="text-slate-400 dark:text-slate-500 italic flex items-center gap-3 font-medium bg-slate-50/50 dark:bg-[#0a1628]/60 p-6 rounded-2xl border border-slate-200/50 dark:border-[#1e3a5f]/50">
              <User className="w-5 h-5 text-slate-300 dark:text-slate-600" />
              {email.body}
            </div>
          ) : (
            <div
              className="bg-white/40 dark:bg-[#0a1628]/60 p-6 rounded-2xl border border-white/50 dark:border-[#1e3a5f]/50 shadow-sm min-h-[150px] quill-content"
              dangerouslySetInnerHTML={{ __html: email.body || email.preview }}
            />
          )}

          {/* Attachments */}
          {!showHackerView && email.attachments && email.attachments.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {email.attachments.map((att, i) => (
                <a
                  key={i}
                  href={`data:${att.content_type};base64,${att.data}`}
                  download={att.filename}
                  className="flex items-center gap-2 bg-white/60 dark:bg-[#0f2137] p-2.5 rounded-xl border border-white/80 dark:border-[#1e3a5f] shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                    <Key className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                      {att.filename}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      {Math.round((att.data.length * 3) / 4 / 1024)} KB
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}

          {/* Verification footer */}
          {!showHackerView && (isL2 || isL3) && email.decryption_status === 'verified' && (
            <div className="mt-8 flex items-center gap-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/20 w-fit px-4 py-2 rounded-xl border border-emerald-100/50 dark:border-emerald-800/40">
              <CheckCircle className="w-4 h-4" />
              <span>
                Authenticity verified on {isL3 ? 'One-Time Pad' : 'AES-256-GCM'} decryption.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
