import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectCartItems, selectCartSubtotal, selectDiscount, selectCoupon,
  removeFromCart, updateQty, applyCoupon, removeCoupon, clearCart,
} from '../../store/cartSlice.js'
import { fetchProducts, selectProducts } from '../../store/productSlice.js'
import { showToast } from '../../store/uiSlice.js'
import { formatPrice, validateCoupon, getShipping } from '../../utils/helpers.js'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'

export default function Cart() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const items     = useSelector(selectCartItems)
  const allProducts = useSelector(selectProducts)

  useEffect(() => {
    if (!allProducts.length) dispatch(fetchProducts({ pageSize: 100 }))
  }, [dispatch, allProducts.length])
  const subtotal  = useSelector(selectCartSubtotal)
  const discount  = useSelector(selectDiscount)
  const coupon    = useSelector(selectCoupon)
  const [couponInput, setCouponInput] = useState('')
  const shipping  = getShipping(subtotal)
  const total     = subtotal - discount + shipping

  const handleApply = () => {
    const r = validateCoupon(couponInput, subtotal)
    if (r.valid) {
      dispatch(applyCoupon({ code: couponInput.toUpperCase(), discount: r.discount }))
      dispatch(showToast({ message: r.label, type: 'success' }))
      setCouponInput('')
    } else {
      dispatch(showToast({ message: r.message, type: 'error' }))
    }
  }

  const suggested = allProducts.filter(p => !items.find(i => i.id === p.id)).slice(0, 3)

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', background: 'var(--black)' }}>
        <i className="ti ti-shopping-bag" style={{ fontSize: 64, color: 'var(--border)', marginBottom: '1.5rem' }} />
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginBottom: '0.5rem' }}>Your bag is empty</h2>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: '2rem' }}>Looks like you haven't added anything yet.</p>
        <button className="btn-primary" onClick={() => navigate('/products')}>
          Explore Collection <i className="ti ti-arrow-right" />
        </button>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      {/* Header */}
      <div style={{ padding: '3rem 3rem 2rem', borderBottom: '0.5px solid var(--border)', background: 'var(--dark3)' }}>
        <p className="eyebrow" style={{ marginBottom: 6 }}>Your Selection</p>
        <h1 className="font-serif" style={{ fontSize: 36, fontWeight: 300 }}>
          Shopping Bag <span style={{ color: 'var(--gold)', fontSize: 24 }}>({items.length})</span>
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 0, padding: '0', alignItems: 'start' }}>
        {/* Cart items */}
        <div style={{ borderRight: '0.5px solid var(--border)' }}>
          {/* Free shipping progress */}
          {subtotal < 999 && (
            <div style={{ padding: '1.25rem 2rem', background: 'var(--dark3)', borderBottom: '0.5px solid var(--border-dim)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Add <strong style={{ color: 'var(--gold)' }}>{formatPrice(999 - subtotal)}</strong> more for free shipping</span>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{Math.round((subtotal / 999) * 100)}%</span>
              </div>
              <div style={{ height: 3, background: 'var(--dark4)', borderRadius: 2 }}>
                <div style={{ height: '100%', width: `${Math.min(100, (subtotal / 999) * 100)}%`, background: 'var(--gold)', borderRadius: 2, transition: 'width 0.4s' }} />
              </div>
            </div>
          )}
          {subtotal >= 999 && (
            <div style={{ padding: '1rem 2rem', background: 'rgba(212,175,55,0.06)', borderBottom: '0.5px solid var(--border)' }}>
              <p style={{ fontSize: 12, color: 'var(--gold)' }}><i className="ti ti-truck" style={{ marginRight: 8 }} />You've unlocked free shipping!</p>
            </div>
          )}

          {/* Items */}
          {items.map((item, idx) => (
            <div
              key={item.key}
              style={{
                display: 'grid', gridTemplateColumns: '100px 1fr auto',
                gap: '1.25rem', padding: '1.5rem 2rem',
                borderBottom: '0.5px solid var(--border-dim)',
              }}
            >
              {/* Thumb */}
              <Link to={`/products/${item.slug}`}>
                <div style={{ height: 120, background: 'var(--dark3)', border: '0.5px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-hanger" style={{ fontSize: 36, color: 'var(--gold-dim)' }} />
                </div>
              </Link>

              {/* Details */}
              <div>
                <Link to={`/products/${item.slug}`} style={{ textDecoration: 'none' }}>
                  <p style={{ fontSize: 15, color: 'var(--cream)', marginBottom: 3 }}>{item.name}</p>
                </Link>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                  Size: {item.size}{item.color ? ` · ${item.color}` : ''}
                </p>
                {/* Qty stepper */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '0.5px solid var(--border)', height: 36 }}>
                    <button onClick={() => dispatch(updateQty({ key: item.key, qty: item.qty - 1 }))}
                      style={{ width: 36, height: '100%', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}>−</button>
                    <span style={{ padding: '0 14px', fontSize: 14, color: 'var(--cream)', minWidth: 36, textAlign: 'center' }}>{item.qty}</span>
                    <button onClick={() => dispatch(updateQty({ key: item.key, qty: item.qty + 1 }))}
                      style={{ width: 36, height: '100%', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}>+</button>
                  </div>
                  <button
                    onClick={() => { dispatch(removeFromCart(item.key)); dispatch(showToast({ message: 'Removed from bag', type: 'info' })) }}
                    style={{ fontSize: 11, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <i className="ti ti-trash" />Remove
                  </button>
                </div>
              </div>

              {/* Price */}
              <div style={{ textAlign: 'right' }}>
                <p className="font-serif" style={{ fontSize: 22, color: 'var(--cream)' }}>{formatPrice(item.price * item.qty)}</p>
                {item.qty > 1 && <p style={{ fontSize: 11, color: 'var(--muted)' }}>{formatPrice(item.price)} each</p>}
              </div>
            </div>
          ))}

          {/* Clear cart */}
          <div style={{ padding: '1rem 2rem' }}>
            <button
              onClick={() => { dispatch(clearCart()); dispatch(showToast({ message: 'Bag cleared', type: 'info' })) }}
              style={{ fontSize: 11, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <i className="ti ti-trash" style={{ marginRight: 6 }} />Clear Bag
            </button>
          </div>
        </div>

        {/* Order Summary sidebar */}
        <div style={{ padding: '2rem', position: 'sticky', top: 80 }}>
          <h2 className="font-serif" style={{ fontSize: 22, fontWeight: 300, marginBottom: '1.5rem' }}>Order Summary</h2>

          {/* Coupon */}
          {!coupon ? (
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Coupon Code</p>
              <div style={{ display: 'flex', gap: 0 }}>
                <input
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="VIRANZA10"
                  onKeyDown={e => e.key === 'Enter' && handleApply()}
                  style={{ flex: 1, background: 'var(--dark3)', border: '0.5px solid var(--border)', padding: '0.7rem 0.75rem', color: 'var(--cream)', fontSize: 12, outline: 'none' }}
                />
                <button className="btn-ghost" onClick={handleApply} style={{ padding: '0.7rem 1rem', fontSize: 10, borderLeft: 'none' }}>Apply</button>
              </div>
              <p style={{ fontSize: 10, color: 'var(--muted)', marginTop: 6 }}>Try: VIRANZA10, FIRST200, STYLE500</p>
            </div>
          ) : (
            <div style={{ background: 'rgba(212,175,55,0.08)', border: '0.5px solid var(--gold)', padding: '0.75rem 1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 11, color: 'var(--gold)' }}><i className="ti ti-tag" style={{ marginRight: 6 }} />{coupon}</p>
                <p style={{ fontSize: 11, color: 'var(--muted)' }}>−{formatPrice(discount)} saved</p>
              </div>
              <button onClick={() => dispatch(removeCoupon())} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 16 }}>
                <i className="ti ti-x" />
              </button>
            </div>
          )}

          {/* Price breakdown */}
          <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
            {[
              ['Subtotal', formatPrice(subtotal), 'var(--cream)'],
              discount > 0 ? [`Coupon (${coupon})`, `−${formatPrice(discount)}`, 'var(--gold)'] : null,
              ['Shipping', shipping === 0 ? 'Free' : formatPrice(shipping), shipping === 0 ? 'var(--gold)' : 'var(--cream)'],
            ].filter(Boolean).map(([label, val, color]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</span>
                <span style={{ fontSize: 13, color }}>{val}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '0.5px solid var(--border)', marginTop: 4 }}>
              <span className="font-serif" style={{ fontSize: 18 }}>Total</span>
              <span className="font-serif" style={{ fontSize: 24, color: 'var(--gold)' }}>{formatPrice(total)}</span>
            </div>
            {discount > 0 && (
              <p style={{ fontSize: 11, color: 'var(--gold)', textAlign: 'right', marginTop: 4 }}>
                You save {formatPrice(discount)}!
              </p>
            )}
          </div>

          <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: 11, marginBottom: 10 }} onClick={() => navigate('/checkout')}>
            Proceed to Checkout <i className="ti ti-arrow-right" />
          </button>
          <Link to="/products" style={{ textDecoration: 'none' }}>
            <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: 10 }}>
              Continue Shopping
            </button>
          </Link>

          {/* Payment icons */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '0.5px solid var(--border-dim)' }}>
            <p style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.15em', marginBottom: 10, textAlign: 'center' }}>SECURE PAYMENT</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
              {['Razorpay', 'UPI', 'Visa', 'MC', 'COD'].map(p => (
                <span key={p} style={{ fontSize: 9, color: 'var(--muted)', border: '0.5px solid var(--border-dim)', padding: '3px 7px', letterSpacing: '0.05em' }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* You may also like */}
      {suggested.length > 0 && (
        <section style={{ padding: '4rem 3rem', borderTop: '0.5px solid var(--border)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p className="eyebrow">Complete Your Look</p>
            <h2 className="font-serif" style={{ fontSize: 28, fontWeight: 300, marginTop: 6 }}>You May Also Like</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)' }}>
            {suggested.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
