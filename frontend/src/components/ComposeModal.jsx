import React, { useState, useEffect, useRef, useCallback } from 'react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { X, Send, Shield, Lock, Zap, AlertTriangle, Key, User, Paperclip } from 'lucide-react'

export default function ComposeModal({ isOpen, onClose, onSend, sending, error, keySizeBytes = 1024 }) {
  const [recipient, setRecipient] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [attachments, setAttachments] = useState([])
  const [securityLevel, setSecurityLevel] = useState(1)
  const [localError, setLocalError] = useState('')
  const fileInputRef = useRef(null)
  const wasOpen = useRef(isOpen)
  const editorContainerRef = useRef(null)
  const [editorHeight, setEditorHeight] = useState(200)
  const isDragging = useRef(false)
  const dragStartY = useRef(0)
  const dragStartH = useRef(0)

  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      setRecipient('')
      setSubject('')
      setBody('')
      setAttachments([])
      setSecurityLevel(1)
      setLocalError('')
    }
    wasOpen.current = isOpen
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const handleDragStart = useCallback((e) => {
    isDragging.current = true
    dragStartY.current = e.clientY || e.touches?.[0]?.clientY || 0
    dragStartH.current = editorHeight
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'ns-resize'
  }, [editorHeight])

  const handleDragMove = useCallback((e) => {
    if (!isDragging.current) return
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0
    const delta = clientY - dragStartY.current
    const newH = Math.max(120, Math.min(600, dragStartH.current + delta))
    setEditorHeight(newH)
  }, [])

  const handleDragEnd = useCallback(() => {
    isDragging.current = false
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  }, [])

  useEffect(() => {
    if (!isOpen) return
    window.addEventListener('mousemove', handleDragMove)
    window.addEventListener('mouseup', handleDragEnd)
    window.addEventListener('touchmove', handleDragMove, { passive: false })
    window.addEventListener('touchend', handleDragEnd)
    return () => {
      window.removeEventListener('mousemove', handleDragMove)
      window.removeEventListener('mouseup', handleDragEnd)
      window.removeEventListener('touchmove', handleDragMove)
      window.removeEventListener('touchend', handleDragEnd)
    }
  }, [isOpen, handleDragMove, handleDragEnd])

  if (!isOpen) return null

  const bodyByteLength = new TextEncoder().encode(body).length
  const attachmentBytes = attachments.reduce((acc, att) => acc + Math.round((att.data.length * 3) / 4), 0)
  const totalByteLength = bodyByteLength + attachmentBytes
  const isOtpExceeded = securityLevel === 3 && totalByteLength > keySizeBytes
  const budgetPct = Math.min((totalByteLength / keySizeBytes) * 100, 100)

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setAttachments(prev => [...prev, {
          filename: file.name,
          content_type: file.type,
          data: reader.result.split(',')[1]
        }])
      }
      reader.readAsDataURL(file)
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    if (!recipient || !subject || !body) {
      setLocalError('Please fill in recipient, subject, and body.')
      return
    }
    if (isOtpExceeded) return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      setLocalError('Please enter a valid recipient email address.')
      return
    }
    const ok = await onSend({ recipient, subject, body, securityLevel, isHtml: true, attachments })
    if (ok) {
      setRecipient('')
      setSubject('')
      setBody('')
      setAttachments([])
      setSecurityLevel(1)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white dark:bg-[#0c1a3a] rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 dark:border-[#1e3a5f] animate-fadeIn">
        {/* Header */}
        <div className="bg-blue-600 dark:bg-blue-700 text-white px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4" />
            <h3 className="font-bold text-sm">New Message</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-blue-700 rounded-md transition text-blue-100 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-3">
          {(error || localError) && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-300 p-2.5 rounded-lg text-xs flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <span>{error || localError}</span>
            </div>
          )}

          {/* To */}
          <div>
            <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">To</label>
            <input
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="recipient@example.com"
              className="w-full px-3 py-2 bg-white dark:bg-[#0a1628] text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-[#1e3a5f] rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          {/* Subject */}
          <div>
            <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter subject..."
              className="w-full px-3 py-2 bg-white dark:bg-[#0a1628] text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-[#1e3a5f] rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          {/* Security Level */}
          <div>
            <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase mb-1.5 block">Security Level</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { level: 1, label: 'Level 1', sub: 'Standard', desc: 'SMTP/TLS', icon: Shield, color: 'blue' },
                { level: 2, label: 'Level 2', sub: 'Quantum AES', desc: 'AES-256-GCM', icon: Lock, color: 'purple' },
                { level: 3, label: 'Level 3', sub: 'One-Time Pad', desc: 'Perfect Secrecy', icon: Zap, color: 'green' },
              ].map(({ level, label, sub, desc, icon: Icon, color }) => {
                const active = securityLevel === level
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSecurityLevel(level)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      active
                        ? `border-${color}-500 bg-${color}-50 dark:bg-${color}-900/30 ring-1 ring-${color}-500/30`
                        : 'border-gray-200 dark:border-[#1e3a5f] bg-slate-50 dark:bg-[#0a1628] hover:bg-slate-100 dark:hover:bg-[#0f2137]'
                    }`}
                    style={active ? {
                      borderColor: color === 'blue' ? '#2563eb' : color === 'purple' ? '#9333ea' : '#16a34a',
                      backgroundColor: color === 'blue' ? 'rgba(239,246,255,.6)' : color === 'purple' ? 'rgba(243,232,255,.6)' : 'rgba(220,252,231,.6)',
                    } : {}}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-[11px] text-gray-800 dark:text-gray-200">{label}</span>
                      <Icon className={`w-3.5 h-3.5 ${active ? (color === 'blue' ? 'text-blue-600' : color === 'purple' ? 'text-purple-600' : 'text-green-600') : 'text-gray-400'}`} />
                    </div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{sub}</p>
                    <span className="text-[9px] text-gray-400 dark:text-gray-500">{desc}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* OTP Budget */}
          {securityLevel === 3 && (
            <div className={`rounded-lg p-2.5 text-xs border ${isOtpExceeded ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700/50' : 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700/50'}`}>
              <div className={`flex justify-between items-center mb-1 font-semibold text-[11px] ${isOtpExceeded ? 'text-red-800 dark:text-red-300' : 'text-green-800 dark:text-green-300'}`}>
                <span className="flex items-center gap-1">
                  <Key className="w-3 h-3" /> OTP Budget:
                </span>
                <span className="font-mono font-bold">{bodyByteLength} / {keySizeBytes} B</span>
              </div>
              <div className={`w-full rounded-full h-1.5 overflow-hidden ${isOtpExceeded ? 'bg-red-200 dark:bg-red-900/50' : 'bg-green-200 dark:bg-green-900/50'}`}>
                <div className={`h-full transition-all ${isOtpExceeded ? 'bg-red-600' : 'bg-green-600'}`} style={{ width: `${budgetPct}%` }} />
              </div>
              {isOtpExceeded && (
                <p className="text-[10px] text-red-600 dark:text-red-400 mt-1 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Exceeds {keySizeBytes}-byte limit!
                </p>
              )}
            </div>
          )}

          {/* Message Body — Resizable */}
          <div>
            <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 block">Message Body</label>
            <div
              ref={editorContainerRef}
              className="compose-editor-wrap border border-gray-300 dark:border-[#1e3a5f] rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all bg-white dark:bg-[#0a1628] flex flex-col overflow-hidden"
              style={{ height: editorHeight }}
            >
              <ReactQuill
                theme="snow"
                value={body}
                onChange={setBody}
                placeholder="Write your email body here..."
                className="compose-quill flex-1 flex flex-col min-h-0"
              />
              <div
                onMouseDown={handleDragStart}
                onTouchStart={handleDragStart}
                className="shrink-0 h-4 flex items-center justify-center cursor-ns-resize bg-gray-50 dark:bg-[#0f2137] border-t border-gray-200 dark:border-[#1e3a5f] hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors group"
                title="Drag to resize"
              >
                <div className="w-8 h-0.5 rounded-full bg-gray-300 dark:bg-gray-600 group-hover:bg-blue-400 transition-colors" />
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileChange} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition flex items-center gap-1.5"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span className="text-[11px] font-semibold">Attach File</span>
            </button>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {attachments.map((att, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-gray-100 dark:bg-[#0f2137] px-2 py-1 rounded-md text-[11px] font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-[#1e3a5f]">
                    <Paperclip className="w-3 h-3" />
                    <span className="truncate max-w-[120px]">{att.filename}</span>
                    <button type="button" onClick={() => removeAttachment(i)} className="text-gray-400 hover:text-red-500 ml-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-[#1e3a5f]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 dark:bg-[#0f2137] hover:bg-gray-200 dark:hover:bg-[#162d50] text-gray-700 dark:text-gray-300 rounded-lg text-xs font-semibold transition border border-gray-200 dark:border-[#1e3a5f]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || isOtpExceeded}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {sending ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Mail</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
