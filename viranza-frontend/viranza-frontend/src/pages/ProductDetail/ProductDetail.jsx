import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart }    from '../../store/cartSlice.js'
import {
  toggleWishlist, selectWishlist,
  fetchProductBySlug, selectCurrent, selectCurrentError,
  fetchProducts, selectProducts,
} from '../../store/productSlice.js'
import { openCart, showToast } from '../../store/uiSlice.js'
import { MOCK_REVIEWS } from '../../utils/mockData.js'
import { formatPrice } from '../../utils/helpers.js'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'

export default function ProductDetail() {
  const { slug }    = useParams()
  const dispatch    = useDispatch()
  const wishlist    = useSelector(selectWishlist)
  const product     = useSelector(selectCurrent)
  const loadError   = useSelector(selectCurrentError)
  const allProducts = useSelector(selectProducts)
  const isWished    = product ? wishlist.includes(product.id) : false

  const [selectedSize,  setSelectedSize]  = useState('')
  const [selectedColor, setSelectedColor] = useState(0)
  const [qty,           setQty]           = useState(1)
  const [tab,           setTab]           = useState('description')
  const [pincode,       setPincode]       = useState('')
  const [pincodeResult, setPincodeResult] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchProductBySlug(slug))
    setSelectedSize('')
    setSelectedColor(0)
    setQty(1)
  }, [slug, dispatch])

  useEffect(() => {
    if (!allProducts.length) dispatch(fetchProducts({ pageSize: 100 }))
  }, [dispatch, allProducts.length])

  if (!product) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', justifyContent: 'center', background: 'var(--black)' }}>
        {loadError ? (
          <>
            <p className="eyebrow" style={{ color: 'var(--muted)' }}>Product unavailable</p>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>We couldn’t load this product. Please try again.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn-primary" onClick={() => dispatch(fetchProductBySlug(slug))}>Retry</button>
              <Link to="/products" className="btn-ghost" style={{ textDecoration: 'none' }}>Back to Products</Link>
            </div>
          </>
        ) : (
          <p className="eyebrow" style={{ color: 'var(--muted)' }}>Loading…</p>
        )}
      </div>
    )
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      dispatch(showToast({ message: 'Please select a size', type: 'error' }))
      return
    }
    for (let i = 0; i < qty; i++) {
      dispatch(addToCart({
        id:        product.id,
        variantId: `${product.id}-${selectedSize}-${selectedColor}`,
        name:      `${product.name} — ${product.subtitle}`,
        size:      selectedSize,
        color:     product.colorNames?.[selectedColor] || '',
        price:     product.price,
        slug:      product.slug,
        image:     null,
      }))
    }
    dispatch(showToast({ message: `${qty} × ${product.name} added to bag`, type: 'success' }))
    dispatch(openCart())
  }

  const checkPincode = () => {
    if (pincode.length === 6) {
      // Mock: always deliverable in 3-5 days
      setPincodeResult({ available: true, days: '3–5 business days', cod: true })
    }
  }

  const similar = allProducts.filter(p => p.id !== product.id && p.gender === product.gender).slice(0, 3)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      {/* Breadcrumb */}
      <div style={{ padding: '1rem 3rem', borderBottom: '0.5px solid var(--border-dim)', fontSize: 11, color: 'var(--muted)' }}>
        <Link to="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Home</Link>
        <span style={{ margin: '0 8px' }}>·</span>
        <Link to="/products" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Products</Link>
        <span style={{ margin: '0 8px' }}>·</span>
        <span style={{ color: 'var(--gold)' }}>{product.name}</span>
      </div>

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, minHeight: '80vh' }}>
        {/* Left: Product visual */}
        <div
          style={{
            background: 'var(--dark3)', position: 'relative',
            borderRight: '0.5px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            minHeight: 600,
          }}
        >
          {product.badge && (
            <span style={{
              position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 2,
              background: product.badge === 'New' ? 'transparent' : 'var(--gold)',
              color: product.badge === 'New' ? 'var(--gold)' : 'var(--black)',
              border: product.badge === 'New' ? '0.5px solid var(--gold)' : 'none',
              fontSize: 9, padding: '3px 10px', letterSpacing: '0.2em', textTransform: 'uppercase',
            }}>
              {product.badge}
            </span>
          )}
          <button
            onClick={() => { dispatch(toggleWishlist(product.id)); dispatch(showToast({ message: isWished ? 'Removed from wishlist' : 'Saved to wishlist', type: 'info' })) }}
            style={{
              position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 2,
              background: 'rgba(10,10,10,0.5)', border: '0.5px solid var(--border)',
              width: 38, height: 38, display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer',
            }}
            aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <i className={isWished ? 'ti ti-heart-filled' : 'ti ti-heart'} style={{ fontSize: 18, color: isWished ? 'var(--gold)' : 'var(--cream)' }} />
          </button>
          {/* Large product image (falls back to illustration when no image) */}
          {product.image ? (
            <img
              src={product.image}
              alt={`${product.name} — ${product.subtitle || ''}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
            />
          ) : (
          <svg viewBox="0 0 360 480" width="340" height="460" xmlns="http://www.w3.org/2000/svg">
            <rect x="60" y="0" width="240" height="400" rx="4" fill="#1A1A1A" stroke="#D4AF37" strokeWidth="0.5" />
            <rect x="0"  y="30" width="70" height="180" rx="3" fill="#141414" stroke="#D4AF37" strokeWidth="0.4" />
            <rect x="290" y="30" width="70" height="180" rx="3" fill="#141414" stroke="#D4AF37" strokeWidth="0.4" />
            <rect x="100" y="420" width="60" height="60" rx="2" fill="#111" stroke="#333" strokeWidth="0.5" />
            <rect x="200" y="420" width="60" height="60" rx="2" fill="#111" stroke="#333" strokeWidth="0.5" />
            <text x="180" y="70" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="20" fill="#D4AF37" letterSpacing="6">VIRANZA</text>
            <rect x="100" y="82" width="160" height="0.5" fill="#D4AF37" opacity="0.6" />
            <circle cx="180" cy="210" r="50" fill="none" stroke="#D4AF37" strokeWidth="0.5" opacity="0.5" />
            <text x="180" y="220" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontStyle="italic" fontSize="36" fill="#D4AF37" opacity="0.8">V</text>
            <rect x="100" y="330" width="160" height="0.5" fill="#D4AF37" opacity="0.3" />
          </svg>
          )}
          {/* Thumbnail strip */}
          <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', display: 'flex', gap: 8 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: 48, height: 56, background: 'var(--dark4)', border: i === 0 ? '1px solid var(--gold)' : '0.5px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="ti ti-hanger" style={{ fontSize: 20, color: 'var(--gold-dim)' }} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product info */}
        <div style={{ padding: '3rem', overflowY: 'auto' }}>
          <p className="eyebrow" style={{ marginBottom: 8 }}>{product.category} · {product.gender}</p>
          <h1 className="font-serif" style={{ fontSize: 34, fontWeight: 300, lineHeight: 1.2, marginBottom: 4 }}>{product.name}</h1>
          <p style={{ fontSize: 16, color: 'var(--muted)', marginBottom: '1.25rem' }}>{product.subtitle}</p>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.5rem' }}>
            <span style={{ color: 'var(--gold)', fontSize: 14 }}>{'★'.repeat(Math.floor(product.rating))}</span>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{product.rating} · {product.reviewCount} reviews</span>
          </div>

          {/* Price */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '0.5px solid var(--border-dim)' }}>
            <span className="font-serif" style={{ fontSize: 32, color: 'var(--cream)' }}>{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <>
                <span style={{ fontSize: 16, color: 'var(--muted)', textDecoration: 'line-through' }}>{formatPrice(product.originalPrice)}</span>
                <span style={{ fontSize: 12, color: 'var(--gold)', border: '0.5px solid var(--gold)', padding: '2px 8px' }}>
                  {product.discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* Color selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--cream)', marginBottom: 10, textTransform: 'uppercase' }}>
              Color: <span style={{ color: 'var(--gold)' }}>{product.colorNames?.[selectedColor]}</span>
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {product.colors?.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedColor(i)}
                  title={product.colorNames?.[i]}
                  style={{
                    width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', padding: 0,
                    border: selectedColor === i ? '2px solid var(--gold)' : '1.5px solid rgba(255,255,255,0.15)',
                    outline: selectedColor === i ? '2px solid transparent' : 'none',
                    boxShadow: selectedColor === i ? '0 0 0 3px rgba(212,175,55,0.25)' : 'none',
                    transition: 'all 0.15s',
                  }}
                  aria-label={product.colorNames?.[i]}
                  aria-pressed={selectedColor === i}
                />
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <p style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--cream)', textTransform: 'uppercase' }}>
                Size: {selectedSize && <span style={{ color: 'var(--gold)' }}>{selectedSize}</span>}
              </p>
              <button style={{ fontSize: 11, color: 'var(--gold)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                Size Guide
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {product.sizes?.map(s => {
                const inStock = product.stock?.[s] > 0
                return (
                  <button
                    key={s}
                    onClick={() => inStock && setSelectedSize(s)}
                    disabled={!inStock}
                    style={{
                      minWidth: 48, height: 40, fontSize: 12, cursor: inStock ? 'pointer' : 'not-allowed',
                      background: selectedSize === s ? 'var(--gold)' : 'transparent',
                      color:      selectedSize === s ? 'var(--black)' : inStock ? 'var(--cream)' : 'var(--muted)',
                      border: `0.5px solid ${selectedSize === s ? 'var(--gold)' : inStock ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)'}`,
                      textDecoration: !inStock ? 'line-through' : 'none',
                      opacity: !inStock ? 0.4 : 1,
                      transition: 'all 0.15s',
                      padding: '0 12px',
                    }}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
            {selectedSize && product.stock?.[selectedSize] <= 3 && (
              <p style={{ fontSize: 11, color: '#E24B4A', marginTop: 8 }}>
                <i className="ti ti-alert-circle" style={{ marginRight: 4 }} />
                Only {product.stock[selectedSize]} left in {selectedSize}
              </p>
            )}
          </div>

          {/* Qty + CTA */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', border: '0.5px solid var(--border)', height: 48 }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: 40, height: '100%', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}>−</button>
              <span style={{ padding: '0 14px', fontSize: 14, color: 'var(--cream)', minWidth: 32, textAlign: 'center' }}>{qty}</span>
              <button onClick={() => setQty(q => q + 1)} style={{ width: 40, height: '100%', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}>+</button>
            </div>
            <button className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: 11 }} onClick={handleAddToCart}>
              <i className="ti ti-shopping-bag" />Add to Bag
            </button>
          </div>

          {/* Buy now */}
          <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center', marginBottom: '1.5rem' }}>
            Buy Now
          </button>

          {/* Trust badges */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              ['ti-truck', 'Free delivery above ₹999'],
              ['ti-refresh', 'Easy 7-day returns'],
              ['ti-shield-check', '100% authentic'],
              ['ti-credit-card', 'Secure payment'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem', background: 'var(--dark3)', border: '0.5px solid var(--border-dim)' }}>
                <i className={`ti ${icon}`} style={{ color: 'var(--gold)', fontSize: 16, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{text}</span>
              </div>
            ))}
          </div>

          {/* Pincode check */}
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ fontSize: 11, color: 'var(--cream)', marginBottom: 8, letterSpacing: '0.1em' }}>Check Delivery</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={pincode}
                onChange={e => { setPincode(e.target.value.replace(/\D/g, '').slice(0, 6)); setPincodeResult(null) }}
                placeholder="Enter pincode"
                maxLength={6}
                style={{ flex: 1, background: 'var(--dark2)', border: '0.5px solid var(--border)', padding: '0.6rem 0.75rem', color: 'var(--cream)', fontSize: 12, outline: 'none' }}
              />
              <button className="btn-ghost" onClick={checkPincode} style={{ padding: '0.6rem 1rem', fontSize: 10 }}>Check</button>
            </div>
            {pincodeResult && (
              <p style={{ fontSize: 11, color: pincodeResult.available ? 'var(--gold)' : '#E24B4A', marginTop: 6 }}>
                <i className={`ti ${pincodeResult.available ? 'ti-check' : 'ti-x'}`} style={{ marginRight: 4 }} />
                {pincodeResult.available ? `Delivery in ${pincodeResult.days}${pincodeResult.cod ? ' · COD available' : ''}` : 'Delivery not available'}
              </p>
            )}
          </div>

          {/* Tabs */}
          <div style={{ borderTop: '0.5px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 0, borderBottom: '0.5px solid var(--border)' }}>
              {['description', 'reviews', 'shipping'].map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  style={{
                    padding: '0.75rem 1.25rem', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: tab === t ? 'var(--gold)' : 'var(--muted)',
                    borderBottom: `2px solid ${tab === t ? 'var(--gold)' : 'transparent'}`,
                    marginBottom: -1,
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div style={{ padding: '1.25rem 0' }}>
              {tab === 'description' && (
                <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.9 }}>
                  <p style={{ marginBottom: '1rem' }}>{product.description || 'A premium silhouette crafted with the VIRANZA signature fit — designed to look effortless while feeling exceptional.'}</p>
                  <ul style={{ paddingLeft: '1.25rem' }}>
                    {['320 GSM 100% cotton blend', 'Oversized unisex fit', 'Ribbed cuffs and hem', 'Kangaroo pocket', 'Pre-shrunk fabric', 'Machine washable'].map(f => (
                      <li key={f} style={{ marginBottom: 4 }}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
              {tab === 'reviews' && (
                <div>
                  {MOCK_REVIEWS.slice(0, 2).map(r => (
                    <div key={r.id} style={{ paddingBottom: '1rem', marginBottom: '1rem', borderBottom: '0.5px solid var(--border-dim)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--dark4)', border: '0.5px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--gold)' }}>{r.initials}</div>
                        <span style={{ fontSize: 12, color: 'var(--cream)' }}>{r.user}</span>
                        <span style={{ fontSize: 10, color: 'var(--gold)' }}>{'★'.repeat(r.rating)}</span>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--muted)', fontStyle: 'italic' }}>"{r.text}"</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'shipping' && (
                <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 2 }}>
                  <p>Free delivery on orders above ₹999.</p>
                  <p>Standard delivery: 3–7 business days.</p>
                  <p>Express delivery: 1–2 business days (₹149 extra).</p>
                  <p>Cash on delivery available on select pincodes.</p>
                  <p>Easy 7-day returns with full refund.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <section style={{ padding: '4rem 3rem', borderTop: '0.5px solid var(--border)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p className="eyebrow">You May Also Like</p>
            <h2 className="font-serif" style={{ fontSize: 28, fontWeight: 300, marginTop: 6 }}>Similar Styles</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)' }}>
            {similar.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
