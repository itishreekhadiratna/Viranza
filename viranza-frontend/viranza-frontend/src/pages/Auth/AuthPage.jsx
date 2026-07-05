import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, register, selectAuth } from '../../store/authSlice.js'
import { showToast } from '../../store/uiSlice.js'

export default function AuthPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { loading, error, token } = useSelector(selectAuth)
  const [tab, setTab] = useState('login')

  // If already logged in, redirect
  useEffect(() => { if (token) navigate('/') }, [token, navigate])

  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)

  // Register state
  const [regForm, setRegForm] = useState({ fullName: '', email: '', password: '', phone: '' })
  const [showRegPass, setShowRegPass] = useState(false)

  const handleLogin = async e => {
    e.preventDefault()
    const result = await dispatch(login(loginForm))
    if (login.fulfilled.match(result)) {
      dispatch(showToast({ message: 'Welcome back!', type: 'success' }))
      navigate('/')
    }
  }

  const handleRegister = async e => {
    e.preventDefault()
    const result = await dispatch(register(regForm))
    if (register.fulfilled.match(result)) {
      dispatch(showToast({ message: 'Account created! Please verify your email.', type: 'success' }))
      setTab('login')
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      {/* Decorative left panel */}
      <div className="hidden md:flex" style={{ flex: 1, maxWidth: 480, flexDirection: 'column', justifyContent: 'center', padding: '3rem', borderRight: '0.5px solid var(--border)' }}>
        <p className="eyebrow" style={{ marginBottom: '1rem' }}>VIRANZA</p>
        <h1 className="font-serif" style={{ fontSize: 48, fontWeight: 300, lineHeight: 1.1, marginBottom: '1.5rem' }}>
          Style<br /><em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>Beyond</em><br />Trends.
        </h1>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.8 }}>
          Join 50,000+ customers who trust VIRANZA for premium fashion that never follows the crowd.
        </p>
        <div style={{ marginTop: '2rem', display: 'flex', gap: '2rem' }}>
          {[['500+', 'Styles'], ['4.9★', 'Rating'], ['Free', 'Returns']].map(([v, l]) => (
            <div key={l}>
              <p className="font-serif" style={{ fontSize: 24, color: 'var(--gold)', fontWeight: 300 }}>{v}</p>
              <p style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Auth form */}
      <div style={{ flex: 1, maxWidth: 420, padding: '2rem' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', marginBottom: '2rem', borderBottom: '0.5px solid var(--border)' }}>
          {['login', 'register'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '0.75rem 1.5rem', fontSize: 11, letterSpacing: '0.2em',
                textTransform: 'uppercase', background: 'none', border: 'none',
                cursor: 'pointer', marginBottom: -1,
                color: tab === t ? 'var(--gold)' : 'var(--muted)',
                borderBottom: `2px solid ${tab === t ? 'var(--gold)' : 'transparent'}`,
                transition: 'all .2s',
              }}
            >
              {t === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ background: 'rgba(226,75,74,0.1)', border: '0.5px solid #E24B4A', padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: 13, color: '#E24B4A', display: 'flex', gap: 8, alignItems: 'center' }}>
            <i className="ti ti-alert-circle" />
            {error}
          </div>
        )}

        {/* LOGIN */}
        {tab === 'login' && (
          <form onSubmit={handleLogin}>
            <Field label="Email" type="email" value={loginForm.email}
              onChange={v => setLoginForm({ ...loginForm, email: v })} placeholder="you@example.com" />
            <div style={{ position: 'relative' }}>
              <Field label="Password" type={showPass ? 'text' : 'password'}
                value={loginForm.password}
                onChange={v => setLoginForm({ ...loginForm, password: v })} placeholder="••••••••" />
              <button type="button" onClick={() => setShowPass(s => !s)}
                style={{ position: 'absolute', right: 12, top: 36, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
                <i className={`ti ${showPass ? 'ti-eye-off' : 'ti-eye'}`} />
              </button>
            </div>
            <div style={{ textAlign: 'right', marginBottom: '1.5rem' }}>
              <Link to="/forgot-password" style={{ fontSize: 12, color: 'var(--gold)', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </div>
            <button type="submit" className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', opacity: loading ? 0.6 : 1 }}
              disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
            <Divider />
            <GoogleBtn label="Continue with Google" />
          </form>
        )}

        {/* REGISTER */}
        {tab === 'register' && (
          <form onSubmit={handleRegister}>
            <Field label="Full Name" value={regForm.fullName}
              onChange={v => setRegForm({ ...regForm, fullName: v })} placeholder="Your full name" />
            <Field label="Email" type="email" value={regForm.email}
              onChange={v => setRegForm({ ...regForm, email: v })} placeholder="you@example.com" />
            <Field label="Phone" type="tel" value={regForm.phone}
              onChange={v => setRegForm({ ...regForm, phone: v.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" />
            <div style={{ position: 'relative' }}>
              <Field label="Password" type={showRegPass ? 'text' : 'password'}
                value={regForm.password}
                onChange={v => setRegForm({ ...regForm, password: v })} placeholder="Min 8 characters" />
              <button type="button" onClick={() => setShowRegPass(s => !s)}
                style={{ position: 'absolute', right: 12, top: 36, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
                <i className={`ti ${showRegPass ? 'ti-eye-off' : 'ti-eye'}`} />
              </button>
            </div>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              By creating an account you agree to our{' '}
              <Link to="/terms" style={{ color: 'var(--gold)' }}>Terms</Link> and{' '}
              <Link to="/privacy" style={{ color: 'var(--gold)' }}>Privacy Policy</Link>.
            </p>
            <button type="submit" className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', opacity: loading ? 0.6 : 1 }}
              disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
            <Divider />
            <GoogleBtn label="Sign up with Google" />
          </form>
        )}
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.15em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required
        style={{
          width: '100%', background: 'var(--dark3)', border: '0.5px solid var(--border)',
          padding: '0.75rem 0.85rem', color: 'var(--cream)', fontSize: 13,
          outline: 'none', transition: 'border-color .15s',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--gold)'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
      />
    </div>
  )
}

function Divider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
      <div style={{ flex: 1, height: 0.5, background: 'var(--border)' }} />
      <span style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.1em' }}>OR</span>
      <div style={{ flex: 1, height: 0.5, background: 'var(--border)' }} />
    </div>
  )
}

function GoogleBtn({ label }) {
  return (
    <button
      type="button"
      className="btn-ghost"
      style={{ width: '100%', justifyContent: 'center', gap: 10, padding: '0.8rem' }}
      onClick={() => alert('Google OAuth — configure GOOGLE_CLIENT_ID in .env to enable')}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
      {label}
    </button>
  )
}
