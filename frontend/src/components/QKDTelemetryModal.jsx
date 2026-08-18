import React, { useState, useEffect } from 'react'
import { X, Zap, Key, RefreshCw, CheckCircle, Lock, Layers, Eye, EyeOff, AlertTriangle, ShieldAlert } from 'lucide-react'
import { simulateEavesdrop, restoreKeys } from '../api/client'

export default function QKDTelemetryModal({
  isOpen,
  onClose,
  kmStatus,
  onGenerateBank,
  userEmail,
  targetPeer,
  setTargetPeer,
  onRefresh,
}) {
  const [generating, setGenerating] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [eavesdropResult, setEavesdropResult] = useState(null)
  const [eavesdropping, setEavesdropping] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [eavesdropPct, setEavesdropPct] = useState(40)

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
  const usedPct = total > 0 ? Math.round((used / total) * 100) : 0

  const handleGenerate = async () => {
    setGenerating(true)
    setSuccessMsg('')
    setEavesdropResult(null)
    try {
      await onGenerateBank(userEmail, targetPeer, 100, 1024)
      setSuccessMsg(`Generated 100 fresh QKD paired keys for ${targetPeer}!`)
    } catch (e) {
      console.error(e)
    } finally {
      setGenerating(false)
    }
  }

  const handleEavesdrop = async () => {
    setEavesdropping(true)
    setEavesdropResult(null)
    setSuccessMsg('')
    try {
      const res = await simulateEavesdrop(userEmail, targetPeer, eavesdropPct / 100)
      setEavesdropResult(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setEavesdropping(false)
    }
  }

  const handleRestore = async () => {
    setRestoring(true)
    setEavesdropResult(null)
    setSuccessMsg('')
    try {
      await restoreKeys(userEmail, targetPeer)
      setSuccessMsg('Keys restored! Fresh key bank generated — eavesdropper cleared.')
      if (onRefresh) onRefresh()
    } catch (e) {
      console.error(e)
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white dark:bg-[#0c1a3a] rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-[#1e3a5f] animate-fadeIn">
        <div className="bg-gradient-to-r from-purple-800 to-indigo-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-300 animate-pulse" />
            <h3 className="font-bold text-base">Quantum Key Manager</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close telemetry"
            className="p-1.5 hover:bg-purple-700/60 rounded-md transition text-purple-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Status */}
          <div className="bg-purple-50 dark:bg-purple-900/25 border border-purple-200 dark:border-purple-800/50 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center text-xs text-purple-900 dark:text-purple-200">
              <span className="font-medium text-purple-700 dark:text-purple-300">KM Mode:</span>
              <span className="font-mono bg-purple-200 dark:bg-purple-800/50 text-purple-800 dark:text-purple-200 px-2 py-0.5 rounded-full font-bold uppercase">
                {kmStatus?.km_mode || 'Simulated'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white dark:bg-[#0a1628] rounded-lg border border-purple-100 dark:border-purple-800/40 p-2">
                <div className="text-[10px] text-purple-500 dark:text-purple-400 font-semibold uppercase">Available</div>
                <div className="font-mono font-bold text-lg text-purple-900 dark:text-purple-200">{available}</div>
              </div>
              <div className="bg-white dark:bg-[#0a1628] rounded-lg border border-purple-100 dark:border-purple-800/40 p-2">
                <div className="text-[10px] text-purple-500 dark:text-purple-400 font-semibold uppercase">Consumed</div>
                <div className="font-mono font-bold text-lg text-purple-900 dark:text-purple-200">{used}</div>
              </div>
              <div className="bg-white dark:bg-[#0a1628] rounded-lg border border-purple-100 dark:border-purple-800/40 p-2">
                <div className="text-[10px] text-purple-500 dark:text-purple-400 font-semibold uppercase">Key Size</div>
                <div className="font-mono font-bold text-lg text-purple-900 dark:text-purple-200">{kmStatus?.key_size_bytes || 1024}B</div>
              </div>
            </div>
            {total > 0 && (
              <div>
                <div className="flex justify-between text-[10px] text-purple-600 dark:text-purple-400 mb-1">
                  <span>Usage</span>
                  <span className="font-mono">{usedPct}% consumed</span>
                </div>
                <div className="w-full bg-purple-200 dark:bg-purple-900/50 rounded-full h-2 overflow-hidden">
                  <div className="bg-purple-600 h-full transition-all" style={{ width: `${Math.min(usedPct, 100)}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Peer Input */}
          <div className="bg-gray-50 dark:bg-[#0a1628] border border-gray-200 dark:border-[#1e3a5f] rounded-lg p-3">
            <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Paired Peer</label>
            <input
              type="email"
              value={targetPeer}
              onChange={(e) => setTargetPeer(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 dark:border-[#1e3a5f] bg-white dark:bg-[#0c1a3a] text-gray-900 dark:text-gray-100 rounded outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
          >
            {generating ? (
              <><RefreshCw className="w-4 h-4 animate-spin" /><span>Generating...</span></>
            ) : (
              <><Key className="w-4 h-4" /><span>Generate 100 QKD Keys</span></>
            )}
          </button>

          {/* Eavesdropper Simulation */}
          <div className="border border-red-200 dark:border-red-800/40 rounded-xl p-4 bg-red-50/50 dark:bg-red-900/10 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <span className="text-xs font-bold text-red-700 dark:text-red-300">Eavesdropper Simulation</span>
            </div>
            <p className="text-[10px] text-red-600/70 dark:text-red-400/60 leading-relaxed">
              Corrupts receiver-side keys to simulate Eve intercepting the quantum channel.
              Alice encrypts with her original key, Bob decrypts with a different (corrupted) key → <strong>decryption fails</strong>.
            </p>
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-bold text-red-600 dark:text-red-400 whitespace-nowrap">Corrupt %</label>
              <input
                type="range"
                min="10"
                max="80"
                value={eavesdropPct}
                onChange={(e) => setEavesdropPct(Number(e.target.value))}
                className="flex-1 h-1.5 accent-red-500"
              />
              <span className="text-[10px] font-mono font-bold text-red-700 dark:text-red-300 w-8 text-right">{eavesdropPct}%</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleEavesdrop}
                disabled={eavesdropping || available < 2}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                {eavesdropping ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Corrupting...</span></>
                ) : (
                  <><Eye className="w-3.5 h-3.5" /><span>Simulate Eve</span></>
                )}
              </button>
              <button
                onClick={handleRestore}
                disabled={restoring}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                {restoring ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Restoring...</span></>
                ) : (
                  <><Key className="w-3.5 h-3.5" /><span>Restore Keys</span></>
                )}
              </button>
            </div>

            {/* Eavesdrop Result */}
            {eavesdropResult && (
              <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700/50 rounded-lg p-3 animate-fadeIn space-y-2">
                <div className="flex items-center gap-1.5 text-red-700 dark:text-red-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-[11px] font-bold">Eve Detected — {eavesdropResult.corrupted_keys} Keys Corrupted</span>
                </div>
                <p className="text-[10px] text-red-600 dark:text-red-400 leading-relaxed">
                  {eavesdropResult.description}
                </p>
                <div className="text-[10px] text-red-500 dark:text-red-400 font-mono">
                  Now try sending an email — it will encrypt successfully but <strong>decryption will fail on the receiver side</strong>.
                </div>
              </div>
            )}
          </div>

          {successMsg && (
            <div className="bg-green-50 dark:bg-green-900/25 border border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-300 text-xs p-3 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <p className="text-[10px] text-gray-400 dark:text-gray-500 flex items-start gap-1 leading-relaxed">
            <Layers className="w-3 h-3 mt-0.5 flex-shrink-0" />
            Demo: simulates ETSI GS QKD 014 key distribution. In production, keys are exchanged over a real quantum optical channel.
          </p>
        </div>

        <div className="p-3 bg-gray-50 dark:bg-[#0a1628] border-t border-gray-100 dark:border-[#1e3a5f] text-right">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-200 dark:bg-[#0f2137] hover:bg-gray-300 dark:hover:bg-[#162d50] text-gray-800 dark:text-gray-300 text-xs font-semibold rounded-md transition border border-gray-300 dark:border-[#1e3a5f]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
