import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { closeCart }      from '../../store/uiSlice.js'
import { selectCartOpen } from '../../store/uiSlice.js'
import { showToast }      from '../../store/uiSlice.js'
import {
  selectCartItems, selectCartSubtotal, selectDiscount, selectCoupon,
  removeFromCart, updateQty, applyCoupon, removeCoupon,
} from '../../store/cartSlice.js'
import { formatPrice, validateCoupon, getShipping } from '../../utils/helpers.js'

export default function CartDrawer() {
  const dispatch   = useDispatch()
  const navigate   = useNavigate()
  const open       = useSelector(selectCartOpen)
  const items      = useSelector(selectCartItems)
  const subtotal   = useSelector(selectCartSubtotal)
  const discount   = useSelector(selectDiscount)
  const coupon     = useSelector(selectCoupon)
  const [couponInput, setCouponInput] = useState('')
  const shipping   = getShipping(subtotal)
  const total      = subtotal - discount + shipping

  const handleApplyCoupon = () => {
    const result = validateCoupon(couponInput, subtotal)
    if (result.valid) {
      dispatch(applyCoupon({ code: couponInput.toUpperCase(), discount: result.discount }))
      dispatch(showToast({ message: result.label, type: 'success' }))
      setCouponInput('')
    } else {
      dispatch(showToast({ message: result.message, type: 'error' }))
    }
  }

  const handleCheckout = () => {
    dispatch(closeCart())
    navigate('/checkout')
  }

  if (!open) return null

  return (
    <>
      {/* Overlay */}
      <div className="drawer-overlay" onClick={() => dispatch(closeCart())} />

      {/* Panel */}
      <div className="drawer-panel">
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '0.5px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <div>
            <p className="eyebrow" style={{ marginBottom: 2 }}>Your Bag</p>
            <p className="font-serif" style={{ fontSize: 22, fontWeight: 300 }}>
              {items.length} {items.length === 1 ? 'Item' : 'Items'}
            </p>
          </div>
          <button
            onClick={() => dispatch(closeCart())}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 22 }}
            aria-label="Close cart"
          >
            <i className="ti ti-x" />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0' }}>
          {items.length === 0 ? (
            <div style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
              <i className="ti ti-shopping-bag" style={{ fontSize: 48, color: 'var(--border)', display: 'block', marginBottom: '1rem' }} />
              <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: '1.5rem' }}>Your bag is empty</p>
              <button className="btn-ghost" onClick={() => { dispatch(closeCart()); navigate('/products') }} style={{ fontSize: 10 }}>
                Explore Collection
              </button>
            </div>
          ) : (
            items.map(item => (
              <div
                key={item.key}
                style={{
                  padding: '1rem 1.5rem',
                  borderBottom: '0.5px solid var(--border-dim)',
                  display: 'flex', gap: '1rem',
                }}
              >
                {/* Thumbnail */}
                <Link to={`/products/${item.slug}`} onClick={() => dispatch(closeCart())}>
                  <div
                    style={{
                      width: 72, height: 90,
                      background: 'var(--dark2)',
                      border: '0.5px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <i className="ti ti-hanger" style={{ fontSize: 28, color: 'var(--gold-dim)' }} />
                  </div>
                </Link>

                {/* Details */}
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, color: 'var(--cream)', marginBottom: 3 }}>{item.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
                    Size: {item.size}
                    {item.color ? ` · ${item.color}` : ''}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {/* Qty stepper */}
                    <div
                      style={{
                        display: 'flex', alignItems: 'center',
                        border: '0.5px solid var(--border)', height: 28,
                      }}
                    >
                      <button
                        onClick={() => dispatch(updateQty({ key: item.key, qty: item.qty - 1 }))}
                        style={{ width: 28, height: '100%', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 14 }}
                      >−</button>
                      <span style={{ padding: '0 10px', fontSize: 13, color: 'var(--cream)', minWidth: 20, textAlign: 'center' }}>
                        {item.qty}
                      </span>
                      <button
                        onClick={() => dispatch(updateQty({ key: item.key, qty: item.qty + 1 }))}
                        style={{ width: 28, height: '100%', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 14 }}
                      >+</button>
                    </div>
                    {/* Price */}
                    <span className="font-serif" style={{ fontSize: 17, color: 'var(--cream)' }}>
                      {formatPrice(item.price * item.qty)}
                    </span>
                  </div>
                </div>

                {/* Remove */}
                <button
                  onClick={() => dispatch(removeFromCart(item.key))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 16, alignSelf: 'flex-start' }}
                  aria-label="Remove item"
                >
                  <i className="ti ti-trash" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ borderTop: '0.5px solid var(--border)', padding: '1.25rem 1.5rem' }}>
            {/* Coupon */}
            {!coupon ? (
              <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                <input
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  style={{
                    flex: 1, background: 'var(--dark2)',
                    border: '0.5px solid var(--border)',
                    padding: '0.6rem 0.75rem', color: 'var(--cream)',
                    fontSize: 12, outline: 'none', letterSpacing: '0.1em',
                  }}
                  onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                />
                <button className="btn-ghost" onClick={handleApplyCoupon} style={{ padding: '0.6rem 1rem', fontSize: 10, whiteSpace: 'nowrap' }}>
                  Apply
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'rgba(212,175,55,0.08)', border: '0.5px solid var(--gold)',
                  padding: '0.6rem 0.75rem', marginBottom: '1rem',
                }}
              >
                <span style={{ fontSize: 12, color: 'var(--gold)' }}>
                  <i className="ti ti-tag" style={{ marginRight: 6 }} />{coupon} applied
                </span>
                <button
                  onClick={() => dispatch(removeCoupon())}
                  style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 14 }}
                >
                  <i className="ti ti-x" />
                </button>
              </div>
            )}

            {/* Summary */}
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Subtotal</span><span style={{ color: 'var(--cream)' }}>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span>Coupon discount</span><span style={{ color: 'var(--gold)' }}>−{formatPrice(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Shipping</span>
                <span style={{ color: shipping === 0 ? 'var(--gold)' : 'var(--cream)' }}>
                  {shipping === 0 ? 'Free' : formatPrice(shipping)}
                </span>
              </div>
              {shipping > 0 && (
                <p style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 6 }}>
                  Add {formatPrice(999 - subtotal)} more for free shipping
                </p>
              )}
              <div
                style={{
                  display: 'flex', justifyContent: 'space-between',
                  paddingTop: 10, borderTop: '0.5px solid var(--border)',
                  marginTop: 6,
                }}
              >
                <span className="font-serif" style={{ fontSize: 16, color: 'var(--cream)' }}>Total</span>
                <span className="font-serif" style={{ fontSize: 20, color: 'var(--gold)' }}>{formatPrice(total)}</span>
              </div>
            </div>

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }} onClick={handleCheckout}>
              Proceed to Checkout <i className="ti ti-arrow-right" />
            </button>
            <button
              className="btn-ghost"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8, padding: '0.75rem', fontSize: 10 }}
              onClick={() => { dispatch(closeCart()); navigate('/products') }}
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  )
}
