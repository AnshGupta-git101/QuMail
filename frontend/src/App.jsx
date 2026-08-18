import React, { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import EmailList from './components/EmailList'
import EmailDetail from './components/EmailDetail'
import ComposeModal from './components/ComposeModal'
import QKDTelemetryModal from './components/QKDTelemetryModal'
import SmartSecurityPanel from './components/SmartSecurityPanel'
import QBERDashboard from './components/QBERDashboard'
import SecurityComparisonTable from './components/SecurityComparisonTable'
import BB84Trace from './components/BB84Trace'
import SecurityProof from './components/SecurityProof'
import ProfileModal from './components/ProfileModal'
import LoginPage from './components/LoginPage'
import QKDDemo from './components/QKDDemo'
import DemoMode from './components/DemoMode'
import ArchitectureDiagram from './components/ArchitectureDiagram'
import {
  connectAuth,
  logoutAuth,
  fetchInbox,
  sendEmail,
  getKMStatus,
  generateDemoKeyBank,
  getDemoToken,
} from './api/client'

function inferCategory(email) {
  const subj = (email.subject || '').toLowerCase()
  const from = (email.from_ || '').toLowerCase()
  if (subj.match(/deal|offer|sale|discount|coupon|promo|free|shop|buy|price/)) return 'promotion'
  if (subj.match(/social|friend|follow|like|comment|mention|group|invite|party|birthday/)) return 'social'
  if (subj.match(/update|notification|security|alert|verify|password|account|confirm|receipt|invoice|shipping|order|subscribe|unsubscribe/)) return 'updates'
  return 'primary'
}

export default function App() {
  const [sessionToken, setSessionToken] = useState(null)
  const [userEmail, setUserEmail] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [targetPeer, setTargetPeer] = useState('')
  const [savedSessions, setSavedSessions] = useState({})

  const [activeFolder, setActiveFolder] = useState('inbox')
  const [emails, setEmails] = useState([])
  const [sentEmails, setSentEmails] = useState([])
  const [readIds, setReadIds] = useState([])
  const [selectedEmail, setSelectedEmail] = useState(null)
  const [loadingInbox, setLoadingInbox] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const [kmStatus, setKmStatus] = useState(null)
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [composeError, setComposeError] = useState('')

  const [isTelemetryOpen, setIsTelemetryOpen] = useState(false)
  const [activeQuantumPage, setActiveQuantumPage] = useState(null)
  const [showProfile, setShowProfile] = useState(false)
  const [preLoginView, setPreLoginView] = useState('login')

  const [activeLevelFilter, setActiveLevelFilter] = useState('all')
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('all')

  const [starredIds, setStarredIds] = useState([])
  const [trashedIds, setTrashedIds] = useState([])
  const [spamIds, setSpamIds] = useState([])

  const [theme, setTheme] = useState('light')

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.removeAttribute('data-theme')
    }
  }, [theme])

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))

  const peerFor = (email) =>
    email === 'alice@example.com' ? 'bob@example.com' : 'alice@example.com'

  const markRead = useCallback((email) => {
    if (!email) return
    setReadIds((prev) => (prev.includes(email.id) ? prev : [...prev, email.id]))
  }, [])

  const handleConnect = async (email, appPassword) => {
    setAuthLoading(true)
    setAuthError('')
    try {
      let res
      if (email.includes('@example.com')) {
        res = await getDemoToken(email)
      } else {
        res = await connectAuth(email, appPassword)
      }
      const newToken = res.data.session_token
      const newEmail = res.data.account
      setSessionToken(newToken)
      setUserEmail(newEmail)

      const defaultPeer = email === 'alice@example.com' ? 'bob@example.com' : 'alice@example.com'
      setTargetPeer(defaultPeer)

      setSavedSessions((prev) => ({ ...prev, [newEmail]: { token: newToken, peer: defaultPeer } }))

      try {
        await generateDemoKeyBank(newEmail, defaultPeer, 100, 1024)
      } catch (err) {
        console.log('Key bank auto-init error:', err)
      }
    } catch (err) {
      console.error(err)
      setAuthError(
        err.response?.data?.detail || 'Failed to authenticate. Check your credentials or backend.'
      )
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSwitchAccount = async (email) => {
    if (email === userEmail) return
    if (savedSessions[email]) {
      setSessionToken(savedSessions[email].token)
      setUserEmail(email)
      setTargetPeer(savedSessions[email].peer)
      setSelectedEmail(null)
      setActiveQuantumPage(null)
      return
    }
    await handleConnect(email, 'demo-app-password')
  }

  const handleLogout = async () => {
    try {
      if (sessionToken) await logoutAuth(sessionToken)
    } catch (err) {
      console.log('Logout cleanup skipped:', err)
    }
    setSessionToken(null)
    setUserEmail('')
    setEmails([])
    setSentEmails([])
    setReadIds([])
    setSelectedEmail(null)
    setKmStatus(null)
    setSidebarOpen(false)
    setActiveQuantumPage(null)
    setShowProfile(false)
  }

  const loadData = useCallback(async () => {
    if (!sessionToken || !userEmail) return
    setLoadingInbox(true)
    try {
      const kmRes = await getKMStatus(userEmail, targetPeer)
      setKmStatus(kmRes.data)

      const inboxRes = await fetchInbox(sessionToken)
      setEmails(inboxRes.data.emails)
    } catch (err) {
      console.error('Data refresh error:', err)
      if (err.response && err.response.status === 401) {
        setSessionToken(null)
        setUserEmail('')
      }
    } finally {
      setLoadingInbox(false)
    }
  }, [sessionToken, userEmail, targetPeer])

  useEffect(() => {
    if (sessionToken && targetPeer) {
      loadData()
    }
  }, [sessionToken, targetPeer, loadData])

  const handleSendEmail = async ({ recipient, subject, body, securityLevel, isHtml }) => {
    setSending(true)
    setComposeError('')
    try {
      const res = await sendEmail(sessionToken, recipient, subject, body, securityLevel, isHtml)

      const prefixedSubject =
        securityLevel === 2
          ? `[QuMail L2] ${subject}`
          : securityLevel === 3
            ? `[QuMail L3] ${subject}`
            : subject
      const newSentItem = {
        id: `sent-${Date.now()}`,
        from_: userEmail,
        to: recipient,
        subject: prefixedSubject,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        preview: body.length > 200 ? body.substring(0, 200) + '...' : body,
        body: body,
        raw_ciphertext: res.data.raw_body || null,
        security_level: securityLevel,
        key_id: res.data.key_id || null,
        decryption_status: securityLevel > 1 ? 'verified' : 'plain',
      }
      setSentEmails((prev) => [newSentItem, ...prev])
      setSelectedEmail(newSentItem)
      setActiveFolder('sent')
      markRead(newSentItem)
      setSidebarOpen(false)

      setIsComposeOpen(false)
      loadData()
      return true
    } catch (err) {
      console.error(err)
      if (err.response && err.response.status === 401) {
        setSessionToken(null)
        setUserEmail('')
        return false
      }
      setComposeError(
        err.response?.data?.detail || 'Failed to send email. Check network connection or try again.'
      )
      return false
    } finally {
      setSending(false)
    }
  }

  const handleGenerateKeyBank = async (ownerId, peerId, count, keySize) => {
    try {
      await generateDemoKeyBank(ownerId, peerId, count, keySize)
      loadData()
    } catch (e) {
      console.log('Generate key bank error or offline mode:', e)
      setKmStatus({
        peer_id: peerId,
        available_keys: 100,
        used_keys: 0,
        total_keys: 100,
        key_size_bytes: 1024,
        km_mode: 'simulated',
      })
    }
  }

  const handleSelectFolder = (folder) => {
    setActiveFolder(folder)
    setSelectedEmail(null)
    setSidebarOpen(false)
    setActiveLevelFilter('all')
    setActiveCategoryFilter('all')
  }

  const toggleStar = useCallback((emailId) => {
    setStarredIds((prev) =>
      prev.includes(emailId) ? prev.filter((id) => id !== emailId) : [...prev, emailId]
    )
  }, [])

  const moveToTrash = useCallback((emailId) => {
    setTrashedIds((prev) => (prev.includes(emailId) ? prev : [...prev, emailId]))
    setSelectedEmail((cur) => (cur?.id === emailId ? null : cur))
  }, [])

  const moveToSpam = useCallback((emailId) => {
    setSpamIds((prev) => (prev.includes(emailId) ? prev : [...prev, emailId]))
    setSelectedEmail((cur) => (cur?.id === emailId ? null : cur))
  }, [])

  const restoreFromTrash = useCallback((emailId) => {
    setTrashedIds((prev) => prev.filter((id) => id !== emailId))
  }, [])

  const restoreFromSpam = useCallback((emailId) => {
    setSpamIds((prev) => prev.filter((id) => id !== emailId))
  }, [])

  const openCompose = () => {
    setComposeError('')
    setIsComposeOpen(true)
    setSidebarOpen(false)
  }

  const handleLaunchDemo = async () => {
    setPreLoginView('demo')
  }

  const handleStartFullDemo = async () => {
    await handleConnect('alice@example.com', 'demo-app-password')
    setTimeout(() => {
      setIsComposeOpen(true)
      setComposeError('')
    }, 1500)
  }

  if (!sessionToken) {
    if (preLoginView === 'demo') {
      return (
        <div className="min-h-screen bg-white">
          <div className="p-4 border-b border-gray-200 flex items-center gap-3">
            <button onClick={() => setPreLoginView('login')} className="text-sm text-gray-600 hover:text-gray-900">
              ← Back to Login
            </button>
            <span className="text-sm font-semibold text-gray-800">QuMail — Interactive Demo</span>
          </div>
          <DemoMode onLaunchDemo={handleStartFullDemo} />
        </div>
      )
    }
    return (
      <LoginPage
        onConnect={handleConnect}
        loading={authLoading}
        error={authError}
        onLaunchDemo={handleLaunchDemo}
      />
    )
  }

  const unreadCount = emails.filter((e) => !readIds.includes(e.id) && !trashedIds.includes(e.id) && !spamIds.includes(e.id)).length

  const activeEmails = emails.filter((e) => !trashedIds.includes(e.id) && !spamIds.includes(e.id))

  const displayEmails = activeFolder === 'sent' ? sentEmails
    : activeFolder === 'starred' ? activeEmails.filter((e) => starredIds.includes(e.id))
    : activeFolder === 'spam' ? emails.filter((e) => spamIds.includes(e.id))
    : activeFolder === 'bin' ? emails.filter((e) => trashedIds.includes(e.id))
    : activeFolder === 'drafts' ? []
    : activeEmails

  return (
    <div className="app-shell relative min-h-screen flex font-sans selection:bg-purple-500 selection:text-white overflow-hidden">
      <div className="ambient-mesh" />
      <div className="ambient-orb-purple" />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className={`${sidebarOpen ? 'flex' : 'hidden'} md:flex absolute md:relative z-30 inset-y-0 left-0 shrink-0 h-screen`}>
        <Sidebar
          activeFolder={activeFolder}
          onSelectFolder={(folder) => { handleSelectFolder(folder); setActiveQuantumPage(null) }}
          unreadCount={unreadCount}
          kmStatus={kmStatus}
          onCompose={openCompose}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          onOpenTelemetry={() => {
            setIsTelemetryOpen(true)
            setSidebarOpen(false)
          }}
          activeQuantumPage={activeQuantumPage}
          onSelectQuantumPage={(page) => {
            setActiveQuantumPage(page)
            setSelectedEmail(null)
            setSidebarOpen(false)
          }}
          starredCount={starredIds.length}
          spamCount={spamIds.length}
          trashCount={trashedIds.length}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 z-10 relative h-screen">
        <Header
          userEmail={userEmail}
          kmStatus={kmStatus}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          onOpenTelemetry={() => setIsTelemetryOpen(true)}
          onLogout={handleLogout}
          theme={theme}
          toggleTheme={toggleTheme}
          onOpenProfile={() => setShowProfile(true)}
          onSwitchAccount={handleSwitchAccount}
          savedSessions={savedSessions}
        />

        <div className="flex-1 flex overflow-hidden relative">
          {activeQuantumPage ? (
            <div className="flex-1 overflow-y-auto p-6">
              {activeQuantumPage === 'qkd-demo' && (
                <QKDDemo onBack={() => setActiveQuantumPage(null)} />
              )}
              {activeQuantumPage === 'demo-mode' && (
                <DemoMode onLaunchDemo={handleLaunchDemo} />
              )}
              {activeQuantumPage === 'architecture' && (
                <ArchitectureDiagram />
              )}
              {activeQuantumPage === 'security-overview' && (
                <div className="max-w-4xl mx-auto">
                  <SmartSecurityPanel
                    emails={emails}
                    qkdReady={!!kmStatus && kmStatus.available_keys > 0}
                    keysRemaining={kmStatus?.available_keys || 0}
                    totalKeys={kmStatus?.total_keys || 0}
                    usedKeys={kmStatus?.used_keys || 0}
                    keySizeBytes={kmStatus?.key_size_bytes || 1024}
                    onRefresh={loadData}
                  />
                </div>
              )}
              {activeQuantumPage === 'qber-dashboard' && (
                <div className="max-w-4xl mx-auto">
                  <QBERDashboard
                    userEmail={userEmail}
                    targetPeer={targetPeer}
                    onRefresh={loadData}
                  />
                </div>
              )}
              {activeQuantumPage === 'bb84-trace' && (
                <div className="max-w-4xl mx-auto">
                  <BB84Trace nQubits={16} eveEnabled={true} />
                </div>
              )}
              {activeQuantumPage === 'crypto-comparison' && (
                <div className="max-w-4xl mx-auto">
                  <SecurityComparisonTable />
                </div>
              )}
              {activeQuantumPage === 'security-proofs' && (
                <div className="max-w-4xl mx-auto">
                  <SecurityProof />
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              {selectedEmail ? (
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                  <EmailDetail
                    email={selectedEmail}
                    onBack={() => setSelectedEmail(null)}
                    isStarred={starredIds.includes(selectedEmail?.id)}
                    onToggleStar={() => toggleStar(selectedEmail?.id)}
                    onMoveToTrash={() => { moveToTrash(selectedEmail?.id) }}
                    onMoveToSpam={() => { moveToSpam(selectedEmail?.id) }}
                    isInTrash={trashedIds.includes(selectedEmail?.id)}
                    isInSpam={spamIds.includes(selectedEmail?.id)}
                    onRestore={() => {
                      if (trashedIds.includes(selectedEmail?.id)) restoreFromTrash(selectedEmail?.id)
                      if (spamIds.includes(selectedEmail?.id)) restoreFromSpam(selectedEmail?.id)
                    }}
                    onReply={() => {
                      setIsComposeOpen(true)
                      setComposeError('')
                    }}
                    onForward={() => {
                      setIsComposeOpen(true)
                      setComposeError('')
                    }}
                  />
                </div>
              ) : (
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                  <EmailList
                    emails={displayEmails}
                    selectedEmail={selectedEmail}
                    onSelectEmail={(email) => {
                      setSelectedEmail(email)
                      markRead(email)
                    }}
                    onRefresh={loadData}
                    loading={loadingInbox}
                    searchQuery={searchQuery}
                    activeLevelFilter={activeLevelFilter}
                    setActiveLevelFilter={setActiveLevelFilter}
                    activeCategoryFilter={activeCategoryFilter}
                    setActiveCategoryFilter={setActiveCategoryFilter}
                    starredIds={starredIds}
                    trashedIds={trashedIds}
                    spamIds={spamIds}
                    onToggleStar={toggleStar}
                    onMoveToTrash={moveToTrash}
                    onMoveToSpam={moveToSpam}
                    onRestoreFromTrash={restoreFromTrash}
                    onRestoreFromSpam={restoreFromSpam}
                    folderLabel={
                      activeFolder === 'sent' ? 'Sent Items' :
                      activeFolder === 'starred' ? 'Starred' :
                      activeFolder === 'drafts' ? 'Drafts' :
                      activeFolder === 'spam' ? 'Spam' :
                      activeFolder === 'bin' ? 'Bin' : 'Inbox'
                    }
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ComposeModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSend={handleSendEmail}
        sending={sending}
        error={composeError}
        keySizeBytes={kmStatus?.key_size_bytes || 1024}
      />

      <QKDTelemetryModal
        isOpen={isTelemetryOpen}
        onClose={() => setIsTelemetryOpen(false)}
        kmStatus={kmStatus}
        onGenerateBank={handleGenerateKeyBank}
        userEmail={userEmail}
        targetPeer={targetPeer}
        setTargetPeer={setTargetPeer}
        onRefresh={loadData}
      />

      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        userEmail={userEmail}
        kmStatus={kmStatus}
        theme={theme}
        toggleTheme={toggleTheme}
        onLogout={handleLogout}
      />
    </div>
  )
}
