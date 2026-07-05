import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const COLLECTIONS = [
  {
    id: 1,
    tag: 'MAIN DROP',
    season: 'Summer 2026',
    title: 'Street Luxe',
    subtitle: 'Where premium meets the pavement.',
    description: 'The Street Luxe collection reimagines everyday basics as elevated wardrobe statements. Oversized silhouettes, minimal branding, and fabric that earns a second look.',
    gender: 'UNISEX',
    pieces: 24,
    filter: 'unisex',
    accent: '#D4AF37',
    bg: '#111',
    svgAccent: '#D4AF37',
  },
  {
    id: 2,
    tag: 'WOMEN',
    season: 'Summer 2026',
    title: 'Gold Edition',
    subtitle: 'Confidence has a colour.',
    description: 'Metallic accents, structured co-ords, and fluid silhouettes — the Gold Edition is for women who don\'t dress for anyone but themselves.',
    gender: 'WOMEN',
    pieces: 18,
    filter: 'women',
    accent: '#E8CC6A',
    bg: '#1A1108',
    svgAccent: '#E8CC6A',
  },
  {
    id: 3,
    tag: 'MEN',
    season: 'Summer 2026',
    title: 'Utility Dark',
    subtitle: 'Function is the new flex.',
    description: 'Cargo pockets, washed twills, and layered tones. The Utility Dark collection is built for motion and designed to outlast every trend.',
    gender: 'MEN',
    pieces: 16,
    filter: 'men',
    accent: '#6B7280',
    bg: '#0F1214',
    svgAccent: '#6B7280',
  },
  {
    id: 4,
    tag: 'UNISEX',
    season: 'All Season',
    title: 'Oversized Essentials',
    subtitle: 'The uniform of the unbothered.',
    description: 'Five colours. Three fits. One philosophy — wear it big, wear it always. The Oversized Essentials are the foundation every wardrobe needs.',
    gender: 'UNISEX',
    pieces: 20,
    filter: 'unisex',
    accent: '#D4AF37',
    bg: '#0A0A0A',
    svgAccent: '#D4AF37',
  },
]

function CollectionCard({ collection, index, onClick }) {
  const isLarge = index === 0
  return (
    <div
      onClick={() => onClick(collection)}
      style={{
        gridColumn: isLarge ? 'span 2' : 'span 1',
        gridRow: isLarge ? 'span 2' : 'span 1',
        background: collection.bg,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        minHeight: isLarge ? 520 : 260,
      }}
      onMouseEnter={e => { e.currentTarget.querySelector('.overlay').style.opacity = '1' }}
      onMouseLeave={e => { e.currentTarget.querySelector('.overlay').style.opacity = '0' }}
    >
      {/* SVG decorative background */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.12 }}
        viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <circle cx="200" cy="200" r="180" fill="none" stroke={collection.svgAccent} strokeWidth="0.5" />
        <circle cx="200" cy="200" r="120" fill="none" stroke={collection.svgAccent} strokeWidth="0.3" />
        <rect x="80" y="80" width="240" height="340" rx="2" fill="none" stroke={collection.svgAccent} strokeWidth="0.4" />
        <text x="200" y="215" textAnchor="middle" fontFamily="'Cormorant Garamond',serif"
          fontStyle="italic" fontSize={isLarge ? 80 : 50} fill={collection.svgAccent} opacity="0.3">V</text>
      </svg>

      {/* Content */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '2rem' }}>
        <span style={{ fontSize: 9, letterSpacing: '0.4em', color: collection.accent, marginBottom: 8, textTransform: 'uppercase' }}>
          {collection.tag} · {collection.season}
        </span>
        <h2 className="font-serif" style={{ fontSize: isLarge ? 36 : 22, fontWeight: 300, color: 'white', marginBottom: 6 }}>
          {collection.title}
        </h2>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 12 }}>{collection.subtitle}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 20, height: 0.5, background: collection.accent }} />
          <span style={{ fontSize: 10, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>
            {collection.pieces} pieces
          </span>
        </div>
      </div>

      {/* Hover overlay */}
      <div className="overlay" style={{
        position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)',
        opacity: 0, transition: 'opacity 0.3s', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{
          fontSize: 10, letterSpacing: '0.25em', color: collection.accent,
          border: `0.5px solid ${collection.accent}`, padding: '8px 20px',
          textTransform: 'uppercase',
        }}>
          Explore Collection
        </span>
      </div>
    </div>
  )
}

function CollectionModal({ collection, onClose, onShop }) {
  if (!collection) return null
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)' }} onClick={onClose} />
      <div style={{
        position: 'relative', background: 'var(--dark3)', border: '0.5px solid var(--border)',
        width: '100%', maxWidth: 600, padding: '3rem', margin: '1rem',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 22 }}>
          <i className="ti ti-x" />
        </button>
        <p style={{ fontSize: 9, letterSpacing: '0.4em', color: collection.accent, marginBottom: 8, textTransform: 'uppercase' }}>
          {collection.tag} · {collection.season}
        </p>
        <h2 className="font-serif" style={{ fontSize: 36, fontWeight: 300, marginBottom: '0.5rem' }}>{collection.title}</h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', fontStyle: 'italic', marginBottom: '1.5rem', fontFamily: 'var(--font-serif)' }}>
          "{collection.subtitle}"
        </p>
        {/* Visual */}
        <div style={{ height: 200, background: collection.bg, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <svg viewBox="0 0 400 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <rect width="400" height="200" fill={collection.bg} />
            <circle cx="200" cy="100" r="80" fill="none" stroke={collection.svgAccent} strokeWidth="0.5" opacity="0.3" />
            <text x="200" y="112" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontStyle="italic" fontSize="60" fill={collection.svgAccent} opacity="0.2">V</text>
            <text x="200" y="140" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="14" fill={collection.svgAccent} letterSpacing="6">{collection.title.toUpperCase()}</text>
          </svg>
        </div>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.9, marginBottom: '2rem' }}>
          {collection.description}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => onShop(collection.filter)}>
            Shop {collection.title} <i className="ti ti-arrow-right" />
          </button>
          <button className="btn-ghost" style={{ padding: '0.75rem 1.25rem' }} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Lookbook() {
  const navigate  = useNavigate()
  const [active, setActive] = useState(null)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      {/* Hero */}
      <div style={{ padding: '5rem 3rem 3rem', textAlign: 'center', borderBottom: '0.5px solid var(--border)' }}>
        <p className="eyebrow" style={{ marginBottom: '1rem' }}>SS 2026</p>
        <h1 className="font-serif" style={{ fontSize: 'clamp(36px,6vw,64px)', fontWeight: 300, marginBottom: '1rem' }}>
          The <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>Lookbook</em>
        </h1>
        <p style={{ fontSize: 14, color: 'var(--muted)', maxWidth: 480, margin: '0 auto', lineHeight: 1.8 }}>
          Four collections. One season. Wear Confidence.
        </p>
      </div>

      {/* Collections grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gridTemplateRows: 'auto',
        gap: 1,
        background: 'var(--border)',
        margin: '0',
      }}>
        {COLLECTIONS.map((col, i) => (
          <CollectionCard key={col.id} collection={col} index={i} onClick={setActive} />
        ))}
      </div>

      {/* Influencer/community section */}
      <section style={{ padding: '5rem 3rem', borderTop: '0.5px solid var(--border)' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p className="eyebrow" style={{ marginBottom: 6 }}>Community</p>
          <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300 }}>Style the Gram</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
            Tag <span style={{ color: 'var(--gold)' }}>@viranza.in</span> to be featured
          </p>
        </div>
        {/* Faux instagram grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--border)', maxWidth: 720, margin: '0 auto' }}>
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              style={{ height: 170, background: ['#111', '#141414', '#0f0f0f', '#161616'][i % 4], position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.querySelector('.ig-overlay').style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.querySelector('.ig-overlay').style.opacity = '0'}
            >
              <svg viewBox="0 0 160 170" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <rect width="160" height="170" fill={['#111', '#141414', '#0f0f0f', '#161616'][i % 4]} />
                <circle cx="80" cy="85" r={30 + (i % 3) * 10} fill="none" stroke="#D4AF37" strokeWidth="0.4" opacity="0.2" />
                <text x="80" y="92" textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize="28" fill="#D4AF37" opacity="0.15">V</text>
              </svg>
              <div className="ig-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(212,175,55,0.15)', opacity: 0, transition: 'opacity .2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="ti ti-heart-filled" style={{ fontSize: 24, color: '#D4AF37' }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '4rem 3rem', textAlign: 'center', background: 'var(--dark3)', borderTop: '0.5px solid var(--border)' }}>
        <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>Ready to wear it?</p>
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginBottom: '1.5rem' }}>Shop the full collection</h2>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button className="btn-primary" onClick={() => navigate('/products')}>
            Shop All <i className="ti ti-arrow-right" />
          </button>
          <button className="btn-ghost" onClick={() => navigate('/category/unisex')}>
            Unisex Picks
          </button>
        </div>
      </section>

      {/* Collection modal */}
      <CollectionModal
        collection={active}
        onClose={() => setActive(null)}
        onShop={filter => { setActive(null); navigate(`/category/${filter}`) }}
      />
    </div>
  )
}
