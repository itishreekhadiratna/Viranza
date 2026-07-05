import React, { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart }   from '../../store/cartSlice.js'
import { openCart }    from '../../store/uiSlice.js'
import { showToast }   from '../../store/uiSlice.js'
import { fetchProducts, selectProducts } from '../../store/productSlice.js'
import ProductCard     from '../../components/ProductCard/ProductCard.jsx'
import { MOCK_REVIEWS, MOCK_CATEGORIES } from '../../utils/mockData.js'
import { formatPrice } from '../../utils/helpers.js'

// ── Hero Section ──────────────────────────────────────────────────────────────
function Hero() {
  const navigate = useNavigate()
  return (
    <section
      style={{
        minHeight: '88vh',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Left: copy */}
      <div
        style={{
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '4rem 3rem 4rem 3rem', zIndex: 2,
        }}
      >
        <p className="eyebrow" style={{ marginBottom: '1.5rem' }}>
          <span style={{ display: 'inline-block', width: 20, height: 0.5, background: 'var(--gold)', verticalAlign: 'middle', marginRight: 8 }} />
          New Collection · SS 2026
        </p>
        <h1 className="font-serif" style={{ fontSize: 'clamp(44px, 5vw, 68px)', fontWeight: 300, lineHeight: 1.05, marginBottom: '1.5rem' }}>
          Wear<br />
          <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>Confidence.</em>
          <br />Own Every<br />Room.
        </h1>
        <p style={{ fontSize: 13, color: 'var(--muted)', letterSpacing: '0.05em', lineHeight: 1.9, maxWidth: 340, marginBottom: '2.5rem' }}>
          Premium streetwear crafted for every identity. Timeless design meets modern edge — because style should never follow rules.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => navigate('/products')}>
            Shop Now <i className="ti ti-arrow-right" />
          </button>
          <button className="btn-ghost" onClick={() => navigate('/lookbook')}>
            Explore Lookbook
          </button>
        </div>
        {/* Stats */}
        <div style={{ display: 'flex', gap: '2.5rem', marginTop: '3.5rem' }}>
          {[['500+', 'Styles'], ['50K+', 'Customers'], ['4.9★', 'Rated']].map(([n, l]) => (
            <div key={l}>
              <p className="font-serif" style={{ fontSize: 26, color: 'var(--gold)', fontWeight: 300 }}>{n}</p>
              <p style={{ fontSize: 10, letterSpacing: '0.25em', color: 'var(--muted)', textTransform: 'uppercase' }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: hero visual */}
      <div style={{ position: 'relative', background: 'var(--dark3)', overflow: 'hidden' }}>
        {/* Abstract fabric graphic */}
        <svg viewBox="0 0 560 720" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }} xmlns="http://www.w3.org/2000/svg">
          <rect width="560" height="720" fill="#111" />
          <circle cx="280" cy="300" r="200" fill="none" stroke="#D4AF37" strokeWidth="0.5" opacity="0.15" />
          <circle cx="280" cy="300" r="300" fill="none" stroke="#D4AF37" strokeWidth="0.3" opacity="0.08" />
          {/* Fabric lines */}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={i * 60} x2={560} y2={i * 60 + 80} stroke="#D4AF37" strokeWidth="0.3" opacity="0.06" />
          ))}
          {/* Centre garment silhouette */}
          <rect x="155" y="80" width="250" height="400" rx="4" fill="#1A1A1A" stroke="#D4AF37" strokeWidth="0.5" opacity="0.9" />
          <rect x="60"  y="110" width="105" height="200" rx="4" fill="#141414" stroke="#D4AF37" strokeWidth="0.4" opacity="0.7" />
          <rect x="395" y="110" width="105" height="200" rx="4" fill="#141414" stroke="#D4AF37" strokeWidth="0.4" opacity="0.7" />
          {/* Logo on garment */}
          <text x="280" y="150" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="22" fill="#D4AF37" letterSpacing="6" opacity="0.9">VIRANZA</text>
          <rect x="195" y="162" width="170" height="0.5" fill="#D4AF37" opacity="0.5" />
          {/* V monogram */}
          <circle cx="280" cy="270" r="35" fill="none" stroke="#D4AF37" strokeWidth="0.5" opacity="0.6" />
          <text x="280" y="280" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontStyle="italic" fontSize="28" fill="#D4AF37" opacity="0.8">V</text>
          <rect x="195" y="340" width="170" height="0.5" fill="#D4AF37" opacity="0.3" />
          {/* Price tag */}
          <rect x="340" y="460" width="160" height="50" rx="2" fill="#0A0A0A" stroke="#D4AF37" strokeWidth="0.5" />
          <text x="350" y="480" fontFamily="sans-serif" fontSize="8" fill="#888" letterSpacing="2">OVERSIZED HOODIE</text>
          <text x="350" y="500" fontFamily="'Cormorant Garamond',serif" fontSize="18" fill="#D4AF37">₹2,499</text>
        </svg>
        {/* New arrival badge */}
        <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem' }}>
          <span style={{ background: 'var(--gold)', color: 'var(--black)', fontSize: 9, padding: '4px 10px', letterSpacing: '0.2em', fontWeight: 500, textTransform: 'uppercase' }}>
            New Arrival
          </span>
        </div>
      </div>
    </section>
  )
}

// ── Ticker ────────────────────────────────────────────────────────────────────
function Ticker() {
  const msg = '&nbsp;&nbsp;WEAR CONFIDENCE &nbsp;·&nbsp; NEW ARRIVALS &nbsp;·&nbsp; FREE SHIPPING ABOVE ₹999 &nbsp;·&nbsp; STYLE BEYOND TRENDS &nbsp;·&nbsp; PREMIUM STREETWEAR &nbsp;·&nbsp; UNISEX COLLECTION &nbsp;·&nbsp; MADE FOR EVERY YOU &nbsp;·&nbsp;'
  return (
    <div style={{ background: 'var(--gold)', overflow: 'hidden', padding: '0.55rem 0' }}>
      <p
        className="ticker-inner"
        style={{ fontSize: 10, letterSpacing: '0.25em', color: 'var(--black)', fontWeight: 500, textTransform: 'uppercase' }}
        dangerouslySetInnerHTML={{ __html: msg + msg }}
      />
    </div>
  )
}

// ── Category Grid ─────────────────────────────────────────────────────────────
function Categories() {
  const navigate = useNavigate()
  const icons = { Men: 'ti-shirt', Women: 'ti-dress', Unisex: 'ti-hanger', Accessories: 'ti-sunglasses' }
  return (
    <section style={{ padding: '5rem 0', background: 'var(--black)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <p className="eyebrow">Browse By</p>
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginTop: 6 }}>Shop The Collection</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--border)' }}>
        {MOCK_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => navigate(`/category/${cat.slug}`)}
            style={{
              background: 'var(--dark3)', padding: '2.5rem 1.5rem',
              textAlign: 'center', cursor: 'pointer', border: 'none',
              borderBottom: '2px solid transparent',
              transition: 'background 0.2s, border-color 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--dark2)'; e.currentTarget.style.borderBottomColor = 'var(--gold)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--dark3)'; e.currentTarget.style.borderBottomColor = 'transparent' }}
          >
            <i className={`ti ${icons[cat.name]}`} style={{ fontSize: 32, color: 'var(--gold)', display: 'block', marginBottom: '1rem' }} />
            <p style={{ fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--cream)', marginBottom: 4 }}>{cat.name}</p>
            <p style={{ fontSize: 11, color: 'var(--muted)' }}>{cat.count} styles</p>
          </button>
        ))}
      </div>
    </section>
  )
}

// ── Products Section ──────────────────────────────────────────────────────────
function ProductsSection({ title, eyebrow, products, ctaHref }) {
  const navigate = useNavigate()
  return (
    <section style={{ padding: '5rem 3rem', background: 'var(--black)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginTop: 6 }}>{title}</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)' }}>
        {products.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
      <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
        <button className="btn-ghost" onClick={() => navigate(ctaHref)} style={{ fontSize: 10 }}>
          View All Styles <i className="ti ti-arrow-right" />
        </button>
      </div>
    </section>
  )
}

// ── Lookbook ──────────────────────────────────────────────────────────────────
function Lookbook() {
  return (
    <section style={{ padding: '5rem 3rem', background: 'var(--dark2)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <p className="eyebrow">Editorial</p>
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginTop: 6 }}>The Lookbook</h2>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 1,
          background: 'var(--border)',
          height: 520,
        }}
      >
        {/* Main */}
        <div style={{ background: 'var(--dark3)', gridRow: 'span 2', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}>
          <svg viewBox="0 0 400 520" width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} xmlns="http://www.w3.org/2000/svg">
            <rect width="400" height="520" fill="#141414" />
            <circle cx="200" cy="200" r="140" fill="none" stroke="#D4AF37" strokeWidth="0.5" opacity="0.3" />
            <text x="200" y="210" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="64" fill="#D4AF37" opacity="0.15" fontStyle="italic">V</text>
          </svg>
          <div style={{ position: 'absolute', bottom: '2rem', left: '2rem' }}>
            <p className="eyebrow" style={{ marginBottom: 4 }}>Summer 2026</p>
            <h3 className="font-serif" style={{ fontSize: 28, fontWeight: 300, color: 'var(--cream)' }}>Street Luxe<br />Collection</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: '0.75rem' }}>
              <div style={{ width: 20, height: 0.5, background: 'var(--gold)' }} />
              <span style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Explore Now</span>
            </div>
          </div>
        </div>
        {/* Sub 1 */}
        <div style={{ background: 'var(--dark3)', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}>
          <svg viewBox="0 0 200 260" width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.25 }} xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="260" fill="#1a1a1a" />
            <rect x="40" y="20" width="120" height="220" rx="2" fill="#222" />
          </svg>
          <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.25rem' }}>
            <p className="eyebrow" style={{ marginBottom: 2, fontSize: 8 }}>Unisex</p>
            <h4 className="font-serif" style={{ fontSize: 18, fontWeight: 300 }}>Oversized Essentials</h4>
          </div>
        </div>
        {/* Sub 2 */}
        <div style={{ background: 'var(--dark4)', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}>
          <svg viewBox="0 0 200 260" width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.2 }} xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="260" fill="#111" />
            <rect x="30" y="10" width="140" height="240" rx="2" fill="#1a1a1a" />
            <rect x="70" y="50" width="60" height="0.5" fill="#D4AF37" opacity="0.5" />
          </svg>
          <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.25rem' }}>
            <p className="eyebrow" style={{ marginBottom: 2, fontSize: 8 }}>Women</p>
            <h4 className="font-serif" style={{ fontSize: 18, fontWeight: 300 }}>Gold Edition Co-Ords</h4>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── AI Outfit Recommender ─────────────────────────────────────────────────────
function OutfitSection() {
  const navigate = useNavigate()
  return (
    <section style={{ padding: '4rem 3rem', background: 'var(--dark3)', borderTop: '0.5px solid var(--border)', borderBottom: '0.5px solid var(--border)' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
        <p className="eyebrow"><i className="ti ti-sparkles" style={{ marginRight: 6 }} />AI Stylist</p>
        <h2 className="font-serif" style={{ fontSize: 30, fontWeight: 300, marginTop: 6, marginBottom: '0.5rem' }}>Complete The Look</h2>
        <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.05em', marginBottom: '2rem' }}>
          Our AI suggests the perfect outfit combination for your style
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          {[['TOP', 'Shadow Black Hoodie'], ['BOTTOM', 'Onyx Cargo Trousers'], ['SHOES', 'White Low-Top Sneakers']].map(([label, item], i, arr) => (
            <React.Fragment key={label}>
              <div style={{ background: 'var(--dark2)', border: '0.5px solid var(--gold)', padding: '1rem 1.25rem', textAlign: 'center', minWidth: 140 }}>
                <p style={{ fontSize: 9, letterSpacing: '0.2em', color: 'var(--muted)', marginBottom: 4 }}>{label}</p>
                <p style={{ fontSize: 13, color: 'var(--cream)' }}>{item}</p>
              </div>
              {i < arr.length - 1 && <span className="font-serif" style={{ fontSize: 24, color: 'var(--gold)' }}>+</span>}
            </React.Fragment>
          ))}
        </div>
        <button className="btn-primary" onClick={() => navigate('/style-quiz')}>
          Get My Outfit <i className="ti ti-arrow-right" />
        </button>
      </div>
    </section>
  )
}

// ── Reviews ───────────────────────────────────────────────────────────────────
function Reviews() {
  return (
    <section style={{ padding: '5rem 3rem', background: 'var(--dark2)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <p className="eyebrow">Social Proof</p>
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginTop: 6 }}>What Our Community Says</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        {MOCK_REVIEWS.map(r => (
          <div key={r.id} style={{ border: '0.5px solid var(--border)', padding: '1.75rem', background: 'var(--dark3)' }}>
            <div style={{ color: 'var(--gold)', fontSize: 14, letterSpacing: '0.1em', marginBottom: '1rem' }}>
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            </div>
            <p className="font-serif" style={{ fontSize: 16, color: 'var(--muted)', lineHeight: 1.8, marginBottom: '1.25rem', fontStyle: 'italic' }}>
              "{r.text}"
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: 'var(--dark4)', border: '0.5px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, color: 'var(--gold)', fontWeight: 500,
              }}>
                {r.initials}
              </div>
              <div>
                <p style={{ fontSize: 12, color: 'var(--cream)', fontWeight: 500 }}>
                  {r.user}
                  {r.verified && <span style={{ marginLeft: 6, fontSize: 9, color: 'var(--gold)', letterSpacing: '0.1em' }}>✓ VERIFIED</span>}
                </p>
                <p style={{ fontSize: 10, color: 'var(--muted)' }}>{r.product} · {r.size} · {r.date}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ── Newsletter ────────────────────────────────────────────────────────────────
function Newsletter() {
  const [email, setEmail] = React.useState('')
  const dispatch = useDispatch()
  const handleSubmit = e => {
    e.preventDefault()
    if (email) {
      dispatch(showToast({ message: 'Welcome to the inner circle!', type: 'success' }))
      setEmail('')
    }
  }
  return (
    <section style={{ padding: '5rem 3rem', textAlign: 'center', borderTop: '0.5px solid var(--border)', background: 'var(--black)' }}>
      <p className="eyebrow">Stay Close</p>
      <h2 className="font-serif" style={{ fontSize: 38, fontWeight: 300, marginTop: 6, marginBottom: '0.5rem' }}>Join The Inner Circle</h2>
      <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.15em', marginBottom: '2.5rem' }}>
        Early access · Exclusive drops · 10% off your first order
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', maxWidth: 440, margin: '0 auto' }}>
        <input
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          placeholder="your@email.com"
          required
          style={{
            flex: 1, background: 'transparent',
            border: '0.5px solid var(--border)',
            padding: '0.85rem 1.25rem', color: 'var(--cream)',
            fontSize: 12, outline: 'none',
          }}
        />
        <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap', borderLeft: 'none' }}>
          Subscribe
        </button>
      </form>
    </section>
  )
}

// ── Home Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const dispatch = useDispatch()
  const products = useSelector(selectProducts)

  useEffect(() => {
    dispatch(fetchProducts({ pageSize: 100 }))
  }, [dispatch])

  const bestSellers = (products.filter(p => p.isBestSeller).length ? products.filter(p => p.isBestSeller) : products).slice(0, 3)
  const newArrivals = (products.filter(p => p.isNew).length ? products.filter(p => p.isNew) : products).slice(0, 3)

  return (
    <>
      <Hero />
      <Ticker />
      <Categories />
      <ProductsSection
        eyebrow="Trending Now"
        title="Best Sellers"
        products={bestSellers}
        ctaHref="/products?filter=bestseller"
      />
      <Lookbook />
      <OutfitSection />
      <ProductsSection
        eyebrow="Just Dropped"
        title="New Arrivals"
        products={newArrivals}
        ctaHref="/products?filter=new"
      />
      <Reviews />
      <Newsletter />
    </>
  )
}
