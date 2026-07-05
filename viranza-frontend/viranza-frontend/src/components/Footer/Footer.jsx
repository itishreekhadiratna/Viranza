import React from 'react'
import { Link } from 'react-router-dom'

const LINKS = {
  Shop:  [['Men', '/category/men'], ['Women', '/category/women'], ['Unisex', '/category/unisex'], ['Accessories', '/category/accessories'], ['New Arrivals', '/products?filter=new']],
  Help:  [['Track Order', '/orders'], ['Returns & Exchange', '/returns'], ['Size Guide', '/size-guide'], ['Contact Us', '/contact'], ['FAQ', '/faq']],
  Brand: [['About VIRANZA', '/about'], ['Lookbook', '/lookbook'], ['Influencers', '/influencers'], ['Careers', '/careers'], ['Press', '/press']],
}

export default function Footer() {
  const [email, setEmail] = React.useState('')

  return (
    <footer style={{ background: 'var(--dark3)', borderTop: '0.5px solid var(--border)' }}>
      {/* Main footer grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: '3rem',
          padding: '4rem 3rem',
        }}
        className="footer-grid"
      >
        {/* Brand column */}
        <div>
          <p className="font-serif" style={{ fontSize: 22, color: 'var(--gold)', letterSpacing: '0.25em', marginBottom: 4 }}>VIRANZA</p>
          <p style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.4em', marginBottom: '1.25rem' }}>ବିରାଞ୍ଜା · WEAR CONFIDENCE</p>
          <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.9, maxWidth: 240 }}>
            Premium fashion crafted for every identity. Timeless design meets modern edge — from Bhubaneswar to the world.
          </p>
          {/* Newsletter mini */}
          <div style={{ marginTop: '1.5rem' }}>
            <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 10 }}>
              Join the inner circle
            </p>
            <div style={{ display: 'flex' }}>
              <input
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                style={{
                  flex: 1, background: 'var(--dark2)', border: '0.5px solid var(--border)',
                  padding: '0.6rem 0.75rem', color: 'var(--cream)', fontSize: 11, outline: 'none',
                }}
              />
              <button className="btn-primary" style={{ padding: '0.6rem 1rem', fontSize: 9 }}>
                <i className="ti ti-arrow-right" />
              </button>
            </div>
          </div>
        </div>

        {/* Link columns */}
        {Object.entries(LINKS).map(([heading, links]) => (
          <div key={heading}>
            <p style={{ fontSize: 10, letterSpacing: '0.3em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
              {heading}
            </p>
            <ul style={{ listStyle: 'none' }}>
              {links.map(([label, href]) => (
                <li key={label} style={{ marginBottom: '0.6rem' }}>
                  <Link
                    to={href}
                    style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                    onMouseLeave={e => e.target.style.color = 'var(--muted)'}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div
        style={{
          borderTop: '0.5px solid var(--border)',
          padding: '1.25rem 3rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '1rem',
        }}
      >
        <p style={{ fontSize: 11, color: 'var(--muted)' }}>
          © 2026 VIRANZA · All rights reserved · Made with pride in India 🇮🇳
        </p>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          {['ti-brand-instagram', 'ti-brand-twitter', 'ti-brand-youtube', 'ti-brand-whatsapp'].map(icon => (
            <button
              key={icon}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 18, transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
              aria-label={icon.replace('ti-brand-', '')}
            >
              <i className={`ti ${icon}`} />
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {['Privacy Policy', 'Terms of Service', 'Returns Policy'].map(l => (
            <Link
              key={l}
              to="/"
              style={{ fontSize: 10, color: 'var(--muted)', textDecoration: 'none', letterSpacing: '0.05em' }}
            >
              {l}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  )
}
