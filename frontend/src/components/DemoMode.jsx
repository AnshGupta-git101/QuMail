import { useState, useEffect } from 'react'
import {
  Play, Pause, SkipForward, RotateCcw, CheckCircle2, Circle,
  Shield, Key, Send, Eye, EyeOff, AlertTriangle, ArrowRight,
  Lock, Atom, Radio, ChevronRight,
} from 'lucide-react'

const DEMO_STEPS = [
  {
    id: 'intro',
    title: 'Welcome to QuMail',
    subtitle: 'Quantum-Secured Email Communication',
    description: 'This interactive demo walks you through how QuMail uses Quantum Key Distribution (BB84 protocol) to achieve provably secure email encryption. Step through each phase or click Play.',
    icon: Atom,
    bg: 'from-indigo-500 to-blue-600',
  },
  {
    id: 'keygen',
    title: 'Step 1: QKD Key Generation',
    subtitle: 'BB84 Quantum Key Distribution',
    description: 'Alice and Bob exchange photons in random quantum bases. After measurement, they compare bases publicly and keep only matching results - forming a shared secret key.',
    icon: Key,
    bg: 'from-purple-500 to-violet-600',
    stats: [
      { label: 'Protocol', value: 'BB84' },
      { label: 'Key Size', value: '1024 bytes' },
      { label: 'QBER', value: '2-5%' },
    ],
  },
  {
    id: 'compose',
    title: 'Step 2: Compose Secure Email',
    subtitle: 'Choose Your Encryption Level',
    description: 'L1 sends classical (TLS only). L2 encrypts with AES-256-GCM using the QKD key. L3 uses one-time-pad XOR for information-theoretic security.',
    icon: Send,
    bg: 'from-emerald-500 to-teal-600',
    levels: [
      { level: 1, name: 'Classical TLS', tag: 'Standard', accent: 'bg-slate-100 text-slate-600 border-slate-200' },
      { level: 2, name: 'AES-256-GCM + QKD', tag: 'Quantum', accent: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      { level: 3, name: 'OTP-XOR + QKD', tag: 'Unbreakable', accent: 'bg-violet-50 text-violet-700 border-violet-200' },
    ],
  },
  {
    id: 'encrypt',
    title: 'Step 3: Encryption Pipeline',
    subtitle: 'Real-Time Encryption Process',
    description: 'A key is reserved from the bank, the body is encrypted, a cryptographic envelope is created, and the key is consumed - never to be reused.',
    icon: Lock,
    bg: 'from-amber-500 to-orange-600',
    pipeline: ['Reserve Key', 'Encrypt Body', 'Build Envelope', 'Consume Key', 'Send'],
  },
  {
    id: 'eavesdrop',
    title: 'Step 4: Eavesdropper Detection',
    subtitle: 'What Happens When Eve Intercepts',
    description: 'If Eve intercepts the quantum channel, she introduces ~25% QBER. When it exceeds the 11% threshold, the key is rejected and communication is aborted.',
    icon: Eye,
    bg: 'from-red-500 to-rose-600',
    eavesdropper: true,
  },
  {
    id: 'decrypt',
    title: 'Step 5: Decrypt & Verify',
    subtitle: 'Authenticated Decryption',
    description: 'Bob decrypts using his QKD key copy. AES-256-GCM verifies authenticity. OTP-XOR provides perfect secrecy.',
    icon: Shield,
    bg: 'from-cyan-500 to-blue-600',
  },
]

function ProgressBar({ step, total }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full transition-all duration-500"
        style={{ width: ((step + 1) / total * 100) + '%' }}
      />
    </div>
  )
}

function StepDots({ steps, current, onDotClick }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {steps.map((s, i) => (
        <button
          key={s.id}
          onClick={() => onDotClick(i)}
          title={s.title}
          className={"w-3 h-3 rounded-full transition-all duration-300 " + (
            i === current
              ? "bg-indigo-600 scale-125 shadow-md shadow-indigo-300"
              : i < current
                ? "bg-indigo-300 hover:bg-indigo-400"
                : "bg-gray-300 hover:bg-gray-400"
          )}
        />
      ))}
    </div>
  )
}

function KeyGenAnimation() {
  const [bits, setBits] = useState([])
  const [aliceBases, setAliceBases] = useState([])
  const [bobBases, setBobBases] = useState([])
  const [matched, setMatched] = useState([])

  useEffect(() => {
    setBits([])
    setAliceBases([])
    setBobBases([])
    setMatched([])
    let count = 0
    const interval = setInterval(() => {
      if (count >= 12) { clearInterval(interval); return }
      const bit = Math.random() < 0.5 ? 0 : 1
      const aBase = Math.random() < 0.5 ? '+' : 'x'
      const bBase = Math.random() < 0.5 ? '+' : 'x'
      setBits(p => [...p, bit])
      setAliceBases(p => [...p, aBase])
      setBobBases(p => [...p, bBase])
      setMatched(p => [...p, aBase === bBase])
      count++
    }, 400)
    return () => clearInterval(interval)
  }, [])

  const keptCount = matched.filter(Boolean).length

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Radio className="w-4 h-4 text-purple-500 animate-pulse" />
        <span className="text-xs font-bold text-gray-800">BB84 Photon Exchange</span>
        <span className="ml-auto text-[10px] font-mono text-gray-500">{bits.length}/12 photons sent</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {bits.map((bit, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <div className={"w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-bold border " + (
              matched[i]
                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                : "bg-gray-100 text-gray-400 border-gray-200 line-through"
            )}>
              {bit}
            </div>
            <div className="flex gap-1 text-[8px] text-gray-400 font-mono">
              <span>A:{aliceBases[i]}</span>
              <span>B:{bobBases[i]}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 text-[10px] text-gray-500">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-400" /> Kept ({keptCount})</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-gray-300" /> Discarded</span>
      </div>
    </div>
  )
}

function EncryptionFlowAnimation() {
  const [step, setStep] = useState(0)
  const steps = [
    { label: 'Reserve key from bank', color: 'text-blue-600', icon: '1' },
    { label: 'Encrypt body with AES-256-GCM', color: 'text-purple-600', icon: '2' },
    { label: 'Create cryptographic envelope', color: 'text-amber-600', icon: '3' },
    { label: 'Consume key (one-time use)', color: 'text-emerald-600', icon: '4' },
    { label: 'Ready to send', color: 'text-indigo-600', icon: '5' },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setStep(p => (p + 1) % steps.length)
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
      <div className="text-xs font-bold text-gray-800 mb-3">Encryption Pipeline</div>
      <div className="space-y-2">
        {steps.map((s, i) => (
          <div key={i} className={"flex items-center gap-2 text-xs font-medium transition-all duration-300 " + (
            i <= step ? s.color : "text-gray-300"
          )}>
            {i < step ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : i === step ? (
              <div className="w-3.5 h-3.5 rounded-full border-2 border-indigo-500 animate-spin" style={{ borderTopColor: 'transparent' }} />
            ) : (
              <Circle className="w-3.5 h-3.5 text-gray-300" />
            )}
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <Lock className="w-3 h-3 text-emerald-500" />
          <span className="text-emerald-600 font-bold">ENVELOPE v1 | AES-256-GCM | key_id: qk-42</span>
        </div>
      </div>
    </div>
  )
}

function EavesdropAnimation() {
  const [active, setActive] = useState(false)
  const [qber, setQber] = useState(2.1)

  useEffect(() => {
    if (!active) { setQber(2.1); return }
    let q = 2.1
    const interval = setInterval(() => {
      q = Math.min(25, q + (Math.random() * 3 + 1))
      setQber(q)
      if (q >= 25) clearInterval(interval)
    }, 200)
    return () => clearInterval(interval)
  }, [active])

  const color = qber <= 5 ? 'text-emerald-600' : qber <= 11 ? 'text-amber-600' : 'text-red-600'
  const bgColor = qber <= 5 ? 'bg-emerald-500' : qber <= 11 ? 'bg-amber-500' : 'bg-red-500'

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-gray-800 flex items-center gap-2">
          {active ? <Eye className="w-4 h-4 text-red-500 animate-pulse" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
          Eve: {active ? 'INTERCEPTING' : 'Inactive'}
        </span>
        <button
          onClick={() => setActive(!active)}
          className={"px-3 py-1 rounded-lg text-[10px] font-bold transition-all border " + (
            active ? "bg-red-50 text-red-600 border-red-200" : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
          )}
        >
          {active ? 'STOP EVE' : 'SIMULATE EVE'}
        </button>
      </div>
      <div className="mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-gray-500">QBER (Quantum Bit Error Rate)</span>
          <span className={"text-sm font-black font-mono " + color}>{qber.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div className={"h-full " + bgColor + " rounded-full transition-all duration-200"} style={{ width: (qber / 25 * 100) + '%' }} />
        </div>
        <div className="flex justify-between text-[8px] text-gray-400 mt-1 font-mono">
          <span>0%</span>
          <span className="text-amber-500 font-bold">5% Secure</span>
          <span className="text-red-500 font-bold">11% Abort</span>
          <span>25%</span>
        </div>
      </div>
      {qber > 11 && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-2 animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <div>
              <span className="text-[10px] font-bold text-red-600 block">ABORT - KEY COMPROMISED!</span>
              <span className="text-[9px] text-red-500">QBER exceeds 11% threshold. Eve detected. Communication halted.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DemoMode({ onLaunchDemo }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)

  const step = DEMO_STEPS[currentStep]
  const Icon = step.icon

  useEffect(() => {
    if (!autoPlay) return
    const timer = setTimeout(() => {
      if (currentStep < DEMO_STEPS.length - 1) {
        setCurrentStep(p => p + 1)
      } else {
        setAutoPlay(false)
      }
    }, 4000)
    return () => clearTimeout(timer)
  }, [autoPlay, currentStep])

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-full px-4 py-1.5 mb-4">
            <Atom className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span className="text-xs font-bold text-indigo-600">Interactive Demo</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">How Quantum-Secured Email Works</h1>
          <p className="text-sm text-gray-500 max-w-lg mx-auto">
            Step through the complete flow from quantum key distribution to encrypted email delivery.
          </p>
        </div>

        {/* Progress */}
        <ProgressBar step={currentStep} total={DEMO_STEPS.length} />

        {/* Step Dots + Controls */}
        <div className="flex items-center justify-between">
          <StepDots steps={DEMO_STEPS} current={currentStep} onDotClick={(i) => { setAutoPlay(false); setCurrentStep(i) }} />
          <div className="flex items-center gap-2">
            <button onClick={() => setAutoPlay(!autoPlay)} className={"p-2 rounded-lg transition-all border " + (autoPlay ? "bg-indigo-50 text-indigo-600 border-indigo-200" : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200")}>
              {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button onClick={() => { setCurrentStep(0); setAutoPlay(false) }} className="p-2 rounded-lg bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200 transition-all">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button onClick={() => { setAutoPlay(false); setCurrentStep(p => Math.min(DEMO_STEPS.length - 1, p + 1)) }} className="p-2 rounded-lg bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200 transition-all">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step Card */}
        <div className={"bg-gradient-to-br " + step.bg + " rounded-2xl p-6 text-white relative overflow-hidden"}>
          <div className="absolute inset-0 bg-black/5" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-black">{step.title}</h2>
                <p className="text-xs text-white/70 font-medium">{step.subtitle}</p>
              </div>
            </div>
            <p className="text-sm text-white/90 leading-relaxed max-w-2xl">{step.description}</p>
          </div>
        </div>

        {/* Step-specific visualizations */}
        {step.id === 'keygen' && <KeyGenAnimation />}
        {step.id === 'encrypt' && <EncryptionFlowAnimation />}
        {step.id === 'eavesdrop' && <EavesdropAnimation />}

        {/* Encryption levels */}
        {step.levels && (
          <div className="space-y-3">
            {step.levels.map(l => (
              <div key={l.level} className={"flex items-center gap-4 p-4 rounded-xl border transition-all " + l.accent}>
                <div className={"w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black " + (
                  l.level === 1 ? "bg-slate-200 text-slate-600" :
                  l.level === 2 ? "bg-emerald-200 text-emerald-700" :
                  "bg-violet-200 text-violet-700"
                )}>L{l.level}</div>
                <div className="flex-1">
                  <div className="text-sm font-bold">{l.name}</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/50">{l.tag}</span>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {step.stats && (
          <div className="grid grid-cols-3 gap-3">
            {step.stats.map((s, i) => (
              <div key={i} className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
                <div className="text-lg font-black text-gray-900">{s.value}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Pipeline */}
        {step.pipeline && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              {step.pipeline.map((s, i) => (
                <div key={i} className="flex items-center">
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center mb-2">
                      <span className="text-xs font-bold text-amber-600">{i + 1}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-medium">{s}</span>
                  </div>
                  {i < step.pipeline.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-gray-300 mx-2 mb-4" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Nav buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <button
            onClick={() => { setAutoPlay(false); setCurrentStep(p => Math.max(0, p - 1)) }}
            disabled={currentStep === 0}
            className="text-sm text-gray-500 hover:text-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Back
          </button>
          {currentStep < DEMO_STEPS.length - 1 ? (
            <button
              onClick={() => { setAutoPlay(false); setCurrentStep(p => p + 1) }}
              className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onLaunchDemo}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98]"
            >
              <Play className="w-4 h-4" />
              Launch Live Demo
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
