import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { logout, selectUser } from '../../store/authSlice.js'
import { showToast } from '../../store/uiSlice.js'

const NAV_ITEMS = [
  { id: 'profile',   label: 'My Profile',    icon: 'ti-user' },
  { id: 'orders',    label: 'My Orders',     icon: 'ti-package', href: '/orders' },
  { id: 'wishlist',  label: 'Wishlist',      icon: 'ti-heart',   href: '/wishlist' },
  { id: 'addresses', label: 'Addresses',     icon: 'ti-map-pin' },
  { id: 'security',  label: 'Security',      icon: 'ti-lock' },
]

export default function Profile() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const user      = useSelector(selectUser)
  const [section, setSection]  = useState('profile')
  const [form,    setForm]     = useState({ fullName: user?.fullName || '', phone: user?.phone || '' })
  const [saving,  setSaving]   = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // In production: dispatch(updateProfile(form))
    await new Promise(r => setTimeout(r, 800))
    setSaving(false)
    dispatch(showToast({ message: 'Profile updated', type: 'success' }))
  }

  const handleLogout = () => {
    dispatch(logout())
    dispatch(showToast({ message: 'Logged out successfully', type: 'info' }))
    navigate('/')
  }

  if (!user) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Please sign in to view your profile</p>
          <button className="btn-primary" onClick={() => navigate('/login')}>Sign In</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)', display: 'grid', gridTemplateColumns: '260px 1fr' }}>
      {/* Sidebar */}
      <aside style={{ background: 'var(--dark3)', borderRight: '0.5px solid var(--border)', padding: '2rem 0' }}>
        {/* User avatar */}
        <div style={{ padding: '0 1.5rem 1.5rem', borderBottom: '0.5px solid var(--border)' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'var(--dark4)', border: '0.5px solid var(--gold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, color: 'var(--gold)', fontFamily: 'var(--font-serif)',
            marginBottom: '0.75rem',
          }}>
            {(user.fullName || user.email || '?').charAt(0).toUpperCase()}
          </div>
          <p style={{ fontSize: 14, color: 'var(--cream)', fontWeight: 500 }}>{user.fullName || 'VIRANZA Member'}</p>
          <p style={{ fontSize: 12, color: 'var(--muted)' }}>{user.email}</p>
        </div>
        {/* Nav */}
        <nav style={{ padding: '1rem 0' }}>
          {NAV_ITEMS.map(item => (
            item.href ? (
              <Link
                key={item.id}
                to={item.href}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '0.75rem 1.5rem', fontSize: 13,
                  color: 'var(--muted)', textDecoration: 'none',
                  transition: 'all .15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--cream)'; e.currentTarget.style.background = 'var(--dark4)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted)'; e.currentTarget.style.background = 'transparent' }}
              >
                <i className={`ti ${item.icon}`} style={{ fontSize: 17 }} />
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '0.75rem 1.5rem', fontSize: 13, textAlign: 'left',
                  background: section === item.id ? 'var(--dark4)' : 'transparent',
                  borderTop: 'none', borderRight: 'none', borderBottom: 'none',
                  borderLeft: section === item.id ? '2px solid var(--gold)' : '2px solid transparent',
                  color: section === item.id ? 'var(--cream)' : 'var(--muted)',
                  cursor: 'pointer', transition: 'all .15s',
                }}
              >
                <i className={`ti ${item.icon}`} style={{ fontSize: 17 }} />
                {item.label}
              </button>
            )
          ))}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, width: '100%',
              padding: '0.75rem 1.5rem', fontSize: 13, color: '#EF4444',
              background: 'transparent', border: 'none', cursor: 'pointer',
              marginTop: '0.5rem', textAlign: 'left',
            }}
          >
            <i className="ti ti-logout" style={{ fontSize: 17 }} />
            Sign Out
          </button>
        </nav>
      </aside>

      {/* Content */}
      <div style={{ padding: '2.5rem 3rem' }}>
        {section === 'profile' && (
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>My Account</p>
            <h2 className="font-serif" style={{ fontSize: 28, fontWeight: 300, marginBottom: '2rem' }}>Profile Details</h2>
            <div style={{ maxWidth: 480 }}>
              <Field label="Full Name" value={form.fullName} onChange={v => setForm({ ...form, fullName: v })} />
              <Field label="Email" value={user.email} disabled hint="Email cannot be changed" />
              <Field label="Phone" value={form.phone} onChange={v => setForm({ ...form, phone: v.replace(/\D/g, '').slice(0, 10) })} />
              <div style={{ display: 'flex', gap: 10, marginTop: '0.5rem' }}>
                <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ opacity: saving ? 0.7 : 1 }}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>
            {/* Quick stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '3rem', maxWidth: 480 }}>
              {[['3', 'Orders'], ['2', 'Wishlisted'], ['₹9,097', 'Total Spent']].map(([v, l]) => (
                <div key={l} style={{ background: 'var(--dark3)', border: '0.5px solid var(--border)', padding: '1.25rem', textAlign: 'center' }}>
                  <p className="font-serif" style={{ fontSize: 24, color: 'var(--gold)', fontWeight: 300 }}>{v}</p>
                  <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.1em' }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'addresses' && (
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>My Account</p>
            <h2 className="font-serif" style={{ fontSize: 28, fontWeight: 300, marginBottom: '2rem' }}>Saved Addresses</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxWidth: 640 }}>
              <div style={{ background: 'var(--dark3)', border: '0.5px solid var(--gold)', padding: '1.5rem', position: 'relative' }}>
                <span style={{ position: 'absolute', top: 10, right: 10, fontSize: 9, padding: '2px 8px', background: 'var(--gold)', color: 'var(--black)', letterSpacing: '0.1em' }}>DEFAULT</span>
                <p style={{ fontSize: 10, color: 'var(--gold)', letterSpacing: '0.2em', marginBottom: 8, textTransform: 'uppercase' }}>Home</p>
                <p style={{ fontSize: 13, color: 'var(--cream)', marginBottom: 4 }}>Aryan Khanna · 9876543210</p>
                <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.8 }}>
                  14 Park Street<br />Bhubaneswar, Odisha – 751001
                </p>
                <button style={{ marginTop: '1rem', fontSize: 10, color: 'var(--gold)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  Edit
                </button>
              </div>
              <button
                style={{ border: '1px dashed var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 140, color: 'var(--muted)', transition: 'border-color .2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--gold)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <i className="ti ti-plus" style={{ fontSize: 24 }} />
                <span style={{ fontSize: 11, letterSpacing: '0.1em' }}>Add New Address</span>
              </button>
            </div>
          </div>
        )}

        {section === 'security' && (
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>My Account</p>
            <h2 className="font-serif" style={{ fontSize: 28, fontWeight: 300, marginBottom: '2rem' }}>Security</h2>
            <div style={{ maxWidth: 400 }}>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: '1.5rem' }}>
                Change your password or manage account security settings.
              </p>
              <Field label="Current Password" type="password" value="" onChange={() => {}} />
              <Field label="New Password" type="password" value="" onChange={() => {}} hint="Min 8 characters" />
              <Field label="Confirm New Password" type="password" value="" onChange={() => {}} />
              <button className="btn-primary" style={{ marginTop: '0.5rem' }}>
                Update Password
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', disabled, hint }) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.15em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange?.(e.target.value)}
        disabled={disabled}
        style={{
          width: '100%', background: disabled ? 'var(--dark4)' : 'var(--dark3)',
          border: '0.5px solid var(--border)', padding: '0.75rem 0.85rem',
          color: disabled ? 'var(--muted)' : 'var(--cream)', fontSize: 13, outline: 'none',
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        onFocus={e => !disabled && (e.target.style.borderColor = 'var(--gold)')}
        onBlur={e => (e.target.style.borderColor = 'var(--border)')}
      />
      {hint && <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{hint}</p>}
    </div>
  )
}
