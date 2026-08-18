import React, { useState } from 'react'
import {
  Shield,
  ArrowRight,
  UserCheck,
  AlertTriangle,
  Info,
  Atom,
  CheckCircle,
  Play,
  Zap,
} from 'lucide-react'
import { useGoogleLogin } from '@react-oauth/google'

export default function LoginPage({ onConnect, loading, error, onLaunchDemo }) {
  const [email, setEmail] = useState('')
  const [localError, setLocalError] = useState('')

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (codeResponse) => {
      setLocalError('')
      if (!email) {
         onConnect("google-oauth-login", codeResponse.code);
      } else {
         onConnect(email, codeResponse.code);
      }
    },
    flow: 'auth-code',
    scope: 'https://mail.google.com/ profile email',
    onError: (errorResponse) => {
      console.log('Google Login Error:', errorResponse)
      setLocalError(errorResponse?.error_description || errorResponse?.error || 'Google login popup closed or failed.')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    handleGoogleLogin()
  }

  // Quick Demo Shortcut buttons for hackathon judges & instant local testing
  const handleQuickConnect = (demoEmail) => {
    setEmail(demoEmail)
    onConnect(demoEmail, 'demo-app-password')
  }

  return (
    <div className="min-h-screen bg-[#808080] flex items-center justify-center p-4 sm:p-8 select-none font-sans">
      <div className="w-full max-w-5xl h-[700px] bg-[#09090b] rounded-[2rem] flex overflow-hidden shadow-2xl relative">
        
        {/* LEFT SIDE - Gradient Panel (Hidden on Mobile) */}
        <div className="hidden md:flex md:w-1/2 relative p-12 flex-col justify-center items-center overflow-hidden">
          {/* Vibrant Purple Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#8b5cf6] via-[#6d28d9] to-[#09090b] opacity-90" />
          {/* Noise/Texture Overlay */}
          <div 
            className="absolute inset-0 mix-blend-overlay opacity-30" 
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
          />

          <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center mt-[-40px]">
            <div className="flex items-center gap-2.5 mb-8 text-white">
              <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-9 h-9 drop-shadow-lg">
                <defs>
                  <linearGradient id="login-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                </defs>
                <rect x="4" y="12" width="32" height="21" rx="3.5" fill="url(#login-grad)" />
                <path d="M4 15.5L20 25L36 15.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />
                <ellipse cx="20" cy="18" rx="13" ry="5" transform="rotate(-25 20 18)" stroke="white" strokeWidth="1.2" fill="none" opacity="0.45" />
                <circle cx="28" cy="11.5" r="2.2" fill="white" opacity="0.9">
                  <animate attributeName="opacity" values="0.9;0.35;0.9" dur="2s" repeatCount="indefinite" />
                </circle>
              </svg>
              <span className="text-xl font-bold tracking-tight">Qu<span className="text-purple-300">Mail</span></span>
            </div>

            <h1 className="text-3xl font-bold text-white tracking-tight mb-4">
              Get Started with Us
            </h1>
            <p className="text-sm text-purple-100 font-medium mb-12 px-4 leading-relaxed">
              Complete these easy steps to register and secure your account.
            </p>

            <div className="w-full space-y-3">
              <div className="w-full bg-white text-black rounded-xl p-4 flex items-center gap-4 font-semibold shadow-xl">
                <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-xs">1</div>
                <span>Connect your account</span>
              </div>
              <div className="w-full bg-black/20 text-white/60 rounded-xl p-4 flex items-center gap-4 font-semibold border border-white/10 backdrop-blur-sm">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">2</div>
                <span>Generate QKD Keys</span>
              </div>
              <div className="w-full bg-black/20 text-white/60 rounded-xl p-4 flex items-center gap-4 font-semibold border border-white/10 backdrop-blur-sm">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">3</div>
                <span>Send secure emails</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE - Form Panel */}
        <div className="w-full md:w-1/2 bg-[#09090b] flex flex-col justify-center px-8 sm:px-16 py-12 relative overflow-y-auto">
          
          <div className="max-w-sm w-full mx-auto">
            <div className="text-center mb-8 text-white">
              <h2 className="text-2xl font-bold tracking-tight mb-2">Connect Account</h2>
              <p className="text-xs text-[#a1a1aa]">Sign in with your Google account.</p>
            </div>

            <div className="space-y-5">
              {(error || localError) && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{error || localError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleGoogleLogin()}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 py-3.5 bg-white hover:bg-gray-100 text-black rounded-xl font-bold text-sm transition shadow-lg active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed mt-2"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                {loading ? 'Connecting...' : 'Sign in with Google'}
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center my-8 text-xs text-[#52525b] uppercase font-semibold">
              <div className="h-px bg-[#27272a] w-full" />
              <span className="px-4">Or Quick Demo</span>
              <div className="h-px bg-[#27272a] w-full" />
            </div>

            {/* Big Launch Demo Button */}
            {onLaunchDemo && (
              <button
                type="button"
                onClick={onLaunchDemo}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 active:scale-[0.98] disabled:opacity-70 mb-4 flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                <span>Launch Interactive Demo</span>
                <Zap className="w-4 h-4" />
              </button>
            )}

            {/* Quick Demo Connect Buttons */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleQuickConnect('alice@example.com')}
                className="w-full py-3 px-4 bg-transparent hover:bg-[#18181b] border border-[#27272a] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <UserCheck className="w-4 h-4 text-[#a1a1aa]" />
                <span>Connect as Alice</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickConnect('bob@example.com')}
                className="w-full py-3 px-4 bg-transparent hover:bg-[#18181b] border border-[#27272a] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <UserCheck className="w-4 h-4 text-[#a1a1aa]" />
                <span>Connect as Bob</span>
              </button>
            </div>

            {onLaunchDemo && (
              <p className="mt-8 text-center text-xs text-[#a1a1aa]">
                Curious about QKD?{' '}
                <button 
                  onClick={onLaunchDemo}
                  className="text-white font-semibold hover:underline"
                >
                  View Demo
                </button>
              </p>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}
