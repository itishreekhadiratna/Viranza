import React from 'react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Dashboard',  icon: 'ti-layout-dashboard', path: '/' },
  { label: 'Products',   icon: 'ti-shirt',             path: '/products' },
  { label: 'Orders',     icon: 'ti-package',           path: '/orders' },
  { label: 'Customers',  icon: 'ti-users',             path: '/customers' },
  { label: 'Analytics',  icon: 'ti-chart-line',        path: '/analytics' },
]

export default function Sidebar() {
  return (
    <aside
      style={{
        width: 240, position: 'fixed', top: 0, left: 0, bottom: 0,
        background: 'var(--black)', borderRight: '0.5px solid var(--border)',
        display: 'flex', flexDirection: 'column', zIndex: 50,
      }}
    >
      {/* Logo */}
      <div style={{ padding: '1.75rem 1.5rem', borderBottom: '0.5px solid var(--border)' }}>
        <p className="font-serif" style={{ fontSize: 20, color: 'var(--gold)', letterSpacing: '0.2em', fontWeight: 600 }}>
          VIRANZA
        </p>
        <p style={{ fontSize: 9, letterSpacing: '0.3em', color: 'var(--muted)', marginTop: 2 }}>
          ADMIN PANEL
        </p>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '1.5rem 0.75rem' }}>
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '0.7rem 0.85rem', marginBottom: 4,
              fontSize: 12.5, letterSpacing: '0.03em',
              color: isActive ? 'var(--gold)' : 'var(--muted)',
              background: isActive ? 'rgba(212,175,55,0.08)' : 'transparent',
              borderLeft: isActive ? '2px solid var(--gold)' : '2px solid transparent',
              textDecoration: 'none',
              transition: 'all 0.15s',
            })}
          >
            <i className={`ti ${item.icon}`} style={{ fontSize: 17, width: 18 }} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom: store link + admin info */}
      <div style={{ padding: '1rem 0.75rem', borderTop: '0.5px solid var(--border)' }}>
        <a
          href="#"
          style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '0.7rem 0.85rem',
            fontSize: 12, color: 'var(--muted)', textDecoration: 'none', marginBottom: 8,
          }}
        >
          <i className="ti ti-external-link" style={{ fontSize: 16, width: 18 }} />
          View Storefront
        </a>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '0.6rem 0.85rem', background: 'var(--dark3)',
            border: '0.5px solid var(--border-dim)',
          }}
        >
          <div
            style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'var(--dark4)', border: '0.5px solid var(--gold)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, color: 'var(--gold)', fontWeight: 600, flexShrink: 0,
            }}
          >
            A
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 11, color: 'var(--cream)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Admin User</p>
            <p style={{ fontSize: 9, color: 'var(--muted)' }}>Super Admin</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
