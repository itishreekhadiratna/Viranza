import React from 'react'

export default function StatCard({ label, value, change, icon, prefix = '', accent = 'gold' }) {
  const isPositive = change >= 0
  const accentColors = {
    gold:  'var(--gold)',
    blue:  'var(--blue)',
    green: 'var(--green)',
    orange:'var(--orange)',
  }

  return (
    <div className="admin-card fade-up" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div
          style={{
            width: 42, height: 42, borderRadius: 2,
            background: `${accentColors[accent]}1A`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <i className={`ti ${icon}`} style={{ fontSize: 20, color: accentColors[accent] }} />
        </div>
        <span
          style={{
            fontSize: 11, fontWeight: 500,
            color: isPositive ? 'var(--green)' : 'var(--red)',
            display: 'flex', alignItems: 'center', gap: 3,
          }}
        >
          <i className={`ti ${isPositive ? 'ti-trending-up' : 'ti-trending-down'}`} style={{ fontSize: 13 }} />
          {Math.abs(change)}%
        </span>
      </div>
      <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </p>
      <p className="font-serif" style={{ fontSize: 30, fontWeight: 400, color: 'var(--cream)' }}>
        {prefix}{value}
      </p>
    </div>
  )
}
