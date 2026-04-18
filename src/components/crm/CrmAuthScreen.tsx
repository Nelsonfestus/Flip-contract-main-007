import { Link } from '@tanstack/react-router'
import { AlertCircle, ChevronLeft, Eye, Loader2, LogIn, Mail, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useCrm } from '../../lib/crm/context'

export function CrmAuthScreen() {
  const { login, signup, enterDemoMode } = useCrm()
  const [view, setView] = useState<'login' | 'signup'>('login')
  const [authError, setAuthError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmationSent, setConfirmationSent] = useState(false)

  async function onLogin(e: React.FormEvent) {
    e.preventDefault()
    setAuthError('')
    setSubmitting(true)
    const err = await login(email, password)
    if (err) setAuthError(err)
    setSubmitting(false)
  }

  async function onSignup(e: React.FormEvent) {
    e.preventDefault()
    setAuthError('')
    setSubmitting(true)
    const res = await signup(email, password, name)
    if (res.error) setAuthError(res.error)
    if (res.confirmationSent) setConfirmationSent(true)
    setSubmitting(false)
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#6b6560', fontSize: 13, textDecoration: 'none', marginBottom: 28, transition: 'color 0.2s' }}>
          <ChevronLeft size={16} /> Back to Home
        </Link>

        <div className="animate-fade-in-up" style={{
          background: 'rgba(38,48,64,0.7)', backdropFilter: 'blur(16px)',
          border: '1px solid rgba(61,78,101,0.6)', borderRadius: 20, padding: '36px 32px',
          boxShadow: '0 16px 64px rgba(0,0,0,0.3)',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14, margin: '0 auto 14px',
              background: 'linear-gradient(135deg, #ff7e5f, #e86830)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: '#000', fontWeight: 700,
              boxShadow: '0 4px 16px rgba(255,126,95,0.3)',
            }}>CRM</div>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 30, color: '#f5f0eb', letterSpacing: '0.04em', margin: 0 }}>
              Deal Command Center
            </h1>
            <p style={{ color: '#6b6560', fontSize: 13, marginTop: 6 }}>Manage your leads, offers & wholesale deals</p>
          </div>

          {confirmationSent ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(92,184,133,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Mail size={24} color="#5cb885" />
              </div>
              <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: '#f5f0eb', margin: '0 0 8px' }}>Check Your Email</h2>
              <p style={{ color: '#9a918a', fontSize: 14, lineHeight: 1.6 }}>
                A confirmation link has been sent to <strong style={{ color: '#f5f0eb' }}>{email}</strong>. Click the link to activate your account.
              </p>
              <button onClick={() => { setConfirmationSent(false); setView('login') }} className="btn-ghost" style={{ marginTop: 20 }}>
                Back to Login
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: '#2e3a4d', borderRadius: 10, padding: 3 }}>
                <button
                  onClick={() => { setView('login'); setAuthError('') }}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                    background: view === 'login' ? '#ff7e5f' : 'transparent',
                    color: view === 'login' ? '#000' : '#9a918a',
                    transition: 'all 0.2s',
                  }}
                >
                  <LogIn size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Log In
                </button>
                <button
                  onClick={() => { setView('signup'); setAuthError('') }}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                    background: view === 'signup' ? '#ff7e5f' : 'transparent',
                    color: view === 'signup' ? '#000' : '#9a918a',
                    transition: 'all 0.2s',
                  }}
                >
                  <UserPlus size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Sign Up
                </button>
              </div>

              {authError && (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={16} color="#ef4444" />
                  <span style={{ color: '#ef4444', fontSize: 13 }}>{authError}</span>
                </div>
              )}

              <form onSubmit={view === 'login' ? onLogin : onSignup}>
                {view === 'signup' && (
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Full Name</label>
                    <input className="input-dark" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required />
                  </div>
                )}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Email</label>
                  <input className="input-dark" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Password</label>
                  <input className="input-dark" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" minLength={6} required />
                </div>
                <button type="submit" className="btn-orange" disabled={submitting} style={{ width: '100%', justifyContent: 'center', opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : null}
                  {view === 'login' ? 'Log In' : 'Create Account'}
                </button>
              </form>

              <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid #3d4e65', textAlign: 'center' }}>
                <p style={{ color: '#6b6560', fontSize: 12, marginBottom: 12 }}>Want to see how it works first?</p>
                <button
                  onClick={enterDemoMode}
                  style={{
                    width: '100%', padding: '12px 0', borderRadius: 10, border: '1px solid #3d4e65',
                    background: 'rgba(255,255,255,0.03)', cursor: 'pointer',
                    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                    color: '#5ba3d9', transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  <Eye size={16} />
                  Try Demo — No Sign Up Needed
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
