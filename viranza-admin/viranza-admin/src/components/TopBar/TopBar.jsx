import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/':           ['Dashboard', 'Overview of your store performance'],
  '/products':   ['Products', 'Manage your catalog, inventory & pricing'],
  '/orders':     ['Orders', 'Track and manage customer orders'],
  '/customers':  ['Customers', 'View customer profiles and purchase history'],
  '/analytics':  ['Analytics', 'Deep dive into sales and performance metrics'],
}

export default function TopBar() {
  const location = useLocation()
  const [title, subtitle] = PAGE_TITLES[location.pathname] || ['VIRANZA Admin', '']
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header
      style={{
        height: 72, padding: '0 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '0.5px solid var(--border)',
        background: 'var(--dark2)',
        position: 'sticky', top: 0, zIndex: 40,
      }}
    >
      <div>
        <h1 className="font-serif" style={{ fontSize: 24, fontWeight: 400, color: 'var(--cream)' }}>{title}</h1>
        <p style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{subtitle}</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 15 }} />
          <input
            placeholder="Search…"
            style={{
              background: 'var(--dark3)', border: '0.5px solid var(--border-dim)',
              padding: '0.55rem 0.875rem 0.55rem 2.25rem', fontSize: 12.5,
              color: 'var(--cream)', outline: 'none', width: 220,
            }}
          />
        </div>

        {/* Notification */}
        <button
          style={{
            position: 'relative', background: 'none', border: '0.5px solid var(--border-dim)',
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--muted)',
          }}
          aria-label="Notifications"
        >
          <i className="ti ti-bell" style={{ fontSize: 17 }} />
          <span style={{ position: 'absolute', top: 6, right: 7, width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)' }} />
        </button>

        {/* Quick add product */}
        <button className="btn-primary" style={{ padding: '0.55rem 1.1rem' }}>
          <i className="ti ti-plus" style={{ fontSize: 14 }} />
          Add Product
        </button>
      </div>
    </header>
  )
}
