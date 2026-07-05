import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart }      from '../../store/cartSlice.js'
import { toggleWishlist, selectWishlist } from '../../store/productSlice.js'
import { openCart }       from '../../store/uiSlice.js'
import { showToast }      from '../../store/uiSlice.js'
import { formatPrice }    from '../../utils/helpers.js'

// Product visual for the compact list row: real image when available, else SVG.
function ProductVisual({ product, color }) {
  if (product.image) {
    return (
      <img
        src={product.image}
        alt={`${product.name}${product.subtitle ? ' — ' + product.subtitle : ''}`}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    )
  }
  return <ClothingIllustration gender={product.gender} color={color} />
}

// Minimal SVG clothing illustration by gender
function ClothingIllustration({ gender, color }) {
  const bg = color || (gender === 'WOMEN' ? '#2D1B1B' : gender === 'MEN' ? '#1A1A2E' : '#1A1A1A')
  return (
    <svg viewBox="0 0 200 260" width="140" height="180" xmlns="http://www.w3.org/2000/svg">
      <rect x="30" y="0" width="140" height="220" rx="3" fill={bg} stroke="#D4AF37" strokeWidth="0.5" />
      <rect x="0"  y="22" width="38" height="90" rx="3" fill={bg} stroke="rgba(212,175,55,0.4)" strokeWidth="0.5" />
      <rect x="162" y="22" width="38" height="90" rx="3" fill={bg} stroke="rgba(212,175,55,0.4)" strokeWidth="0.5" />
      <rect x="65" y="40" width="70" height="0.5" fill="#D4AF37" opacity="0.6" />
      <text x="100" y="36" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="11" fill="#D4AF37" letterSpacing="3">VIRANZA</text>
      <circle cx="100" cy="110" r="16" fill="none" stroke="#D4AF37" strokeWidth="0.4" opacity="0.5" />
      <text x="100" y="115" textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize="10" fill="#D4AF37" opacity="0.8">V</text>
    </svg>
  )
}

export default function ProductCard({ product, view = 'grid' }) {
  const dispatch  = useDispatch()
  const wishlist  = useSelector(selectWishlist)
  const isWished  = wishlist.includes(product.id)
  const [selectedSize,  setSelectedSize]  = useState('')
  const [selectedColor, setSelectedColor] = useState(0)
  const [adding, setAdding] = useState(false)

  const currentColor = product.colors?.[selectedColor]

  const handleAddToCart = e => {
    e.preventDefault()
    if (!selectedSize) {
      dispatch(showToast({ message: 'Please select a size', type: 'error' }))
      return
    }
    setAdding(true)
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
    dispatch(showToast({ message: `${product.name} added to cart`, type: 'success' }))
    dispatch(openCart())
    setTimeout(() => setAdding(false), 500)
  }

  const handleWishlist = e => {
    e.preventDefault()
    dispatch(toggleWishlist(product.id))
    dispatch(showToast({
      message: isWished ? 'Removed from wishlist' : 'Added to wishlist',
      type: 'info',
    }))
  }

  if (view === 'list') {
    return (
      <Link to={`/products/${product.slug}`} style={{ textDecoration: 'none' }}>
        <div
          className="flex items-center gap-6 p-4 transition-colors"
          style={{ background: 'var(--dark3)', border: '0.5px solid var(--border)', marginBottom: 1 }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(212,175,55,0.5)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <div style={{ width: 100, height: 130, background: 'var(--dark2)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <ProductVisual product={product} color={currentColor} />
          </div>
          <div className="flex-1">
            <p className="eyebrow" style={{ marginBottom: 4 }}>{product.category} · {product.gender}</p>
            <p className="font-serif" style={{ fontSize: 20, color: 'var(--cream)', marginBottom: 4 }}>{product.name}</p>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>{product.subtitle}</p>
            <div className="flex items-center gap-3">
              <span className="font-serif" style={{ fontSize: 22, color: 'var(--cream)' }}>{formatPrice(product.price)}</span>
              {product.originalPrice && <span style={{ fontSize: 13, color: 'var(--muted)', textDecoration: 'line-through' }}>{formatPrice(product.originalPrice)}</span>}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <button className="btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: 10 }}>Add to Cart</button>
            <button className="btn-ghost" style={{ padding: '0.6rem 1.5rem', fontSize: 10 }}>View</button>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <div
      className="group relative"
      style={{ background: 'var(--dark3)' }}
    >
      {/* Image area */}
      <Link to={`/products/${product.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
        <div
          className="relative overflow-hidden"
          style={{ height: 300, background: 'var(--dark2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {product.badge && (
            <span
              style={{
                position: 'absolute', top: 12, left: 12,
                background: product.badge === 'New' ? 'transparent' : 'var(--gold)',
                color: product.badge === 'New' ? 'var(--gold)' : 'var(--black)',
                border: product.badge === 'New' ? '0.5px solid var(--gold)' : 'none',
                fontSize: 9, padding: '3px 8px', letterSpacing: '0.2em',
                fontWeight: 500, textTransform: 'uppercase', zIndex: 2,
              }}
            >
              {product.badge}
            </span>
          )}

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            style={{
              position: 'absolute', top: 12, right: 12, zIndex: 2,
              background: 'rgba(10,10,10,0.7)', border: '0.5px solid var(--border-dim)',
              width: 34, height: 34, display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer',
              opacity: 0, transition: 'opacity 0.2s',
            }}
            className="group-hover:opacity-100"
            aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <i
              className={isWished ? 'ti ti-heart-filled' : 'ti ti-heart'}
              style={{ fontSize: 15, color: isWished ? 'var(--gold)' : 'var(--cream)' }}
            />
          </button>

          {product.image ? (
            <img
              src={product.image}
              alt={`${product.name}${product.subtitle ? ' — ' + product.subtitle : ''}`}
              className="group-hover:scale-105"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
            />
          ) : (
            <div style={{ transform: 'scale(1)', transition: 'transform 0.4s' }} className="group-hover:scale-105">
              <ClothingIllustration gender={product.gender} color={currentColor} />
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div style={{ padding: '1rem 1rem 1.25rem' }}>
        <p className="eyebrow" style={{ marginBottom: 4, fontSize: 9 }}>{product.category} · {product.gender}</p>
        <Link to={`/products/${product.slug}`} style={{ textDecoration: 'none' }}>
          <p style={{ fontSize: 14, color: 'var(--cream)', marginBottom: 2 }}>{product.name}</p>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>{product.subtitle}</p>
        </Link>

        {/* Colors */}
        {product.colors && (
          <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
            {product.colors.map((c, i) => (
              <button
                key={i}
                onClick={() => setSelectedColor(i)}
                title={product.colorNames?.[i]}
                style={{
                  width: 14, height: 14, borderRadius: '50%',
                  background: c, border: selectedColor === i ? '1.5px solid var(--gold)' : '1px solid rgba(255,255,255,0.15)',
                  cursor: 'pointer', padding: 0, outline: 'none',
                }}
                aria-label={product.colorNames?.[i]}
                aria-pressed={selectedColor === i}
              />
            ))}
          </div>
        )}

        {/* Sizes */}
        {product.sizes && (
          <div className="flex items-center gap-1" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            {product.sizes.map(s => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                style={{
                  width: 30, height: 24, fontSize: 9,
                  letterSpacing: '0.05em', cursor: 'pointer',
                  background: 'transparent',
                  color: selectedSize === s ? 'var(--gold)' : 'var(--muted)',
                  border: `0.5px solid ${selectedSize === s ? 'var(--gold)' : 'rgba(255,255,255,0.12)'}`,
                  transition: 'all 0.15s',
                  opacity: product.stock?.[s] === 0 ? 0.3 : 1,
                  textDecoration: product.stock?.[s] === 0 ? 'line-through' : 'none',
                }}
                disabled={product.stock?.[s] === 0}
                aria-label={`Size ${s}`}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Price + CTA */}
        <div className="flex items-center justify-between">
          <div>
            <span className="font-serif" style={{ fontSize: 20, color: 'var(--cream)' }}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span style={{ fontSize: 11, color: 'var(--muted)', textDecoration: 'line-through', marginLeft: 8 }}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className="btn-gold-outline"
            style={{ padding: '0.4rem 1rem', fontSize: 9 }}
            disabled={adding}
          >
            {adding ? <i className="ti ti-check" style={{ fontSize: 13 }} /> : 'Add'}
          </button>
        </div>

        {/* Rating */}
        <p style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
          <span style={{ color: 'var(--gold)' }}>{'★'.repeat(Math.floor(product.rating))}</span>
          <span style={{ marginLeft: 4 }}>{product.rating} ({product.reviewCount})</span>
        </p>
      </div>
    </div>
  )
}
