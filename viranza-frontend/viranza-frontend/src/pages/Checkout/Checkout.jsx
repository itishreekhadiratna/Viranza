import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  selectCartItems, selectCartSubtotal, selectDiscount, selectCoupon, clearCart,
} from '../../store/cartSlice.js'
import { showToast } from '../../store/uiSlice.js'
import { formatPrice, getShipping, loadRazorpay } from '../../utils/helpers.js'

const STEPS = ['Delivery', 'Payment', 'Review']

const EMPTY_ADDRESS = { name: '', phone: '', email: '', line1: '', line2: '', city: '', state: '', pincode: '', type: 'Home' }

export default function Checkout() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const items     = useSelector(selectCartItems)
  const subtotal  = useSelector(selectCartSubtotal)
  const discount  = useSelector(selectDiscount)
  const coupon    = useSelector(selectCoupon)
  const shipping  = getShipping(subtotal)
  const total     = subtotal - discount + shipping

  const [step,        setStep]        = useState(0)
  const [address,     setAddress]     = useState(EMPTY_ADDRESS)
  const [payMethod,   setPayMethod]   = useState('razorpay')
  const [processing,  setProcessing]  = useState(false)
  const [errors,      setErrors]      = useState({})

  // Address field change
  const onAddr = (field, val) => {
    setAddress(a => ({ ...a, [field]: val }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
  }

  // Validate address step
  const validateAddress = () => {
    const req = { name: 'Full name', phone: 'Phone', email: 'Email', line1: 'Address', city: 'City', state: 'State', pincode: 'Pincode' }
    const errs = {}
    Object.entries(req).forEach(([k, label]) => { if (!address[k]) errs[k] = `${label} is required` })
    if (address.phone && !/^\d{10}$/.test(address.phone)) errs.phone = 'Enter valid 10-digit phone'
    if (address.pincode && !/^\d{6}$/.test(address.pincode)) errs.pincode = 'Enter valid 6-digit pincode'
    if (address.email && !/\S+@\S+\.\S+/.test(address.email)) errs.email = 'Enter valid email'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Razorpay payment handler
  const handleRazorpay = async () => {
    setProcessing(true)
    const loaded = await loadRazorpay()
    if (!loaded) {
      dispatch(showToast({ message: 'Payment gateway failed to load', type: 'error' }))
      setProcessing(false)
      return
    }
    // In production: call API to create Razorpay order, get order_id
    const options = {
      key:          import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_XXXXXXXXXXXXXXXX',
      amount:       total * 100,   // paise
      currency:     'INR',
      name:         'VIRANZA',
      description:  `Order — ${items.length} item${items.length > 1 ? 's' : ''}`,
      image:        '/logo.png',
      handler: res => {
        // In production: verify on backend with res.razorpay_payment_id + signature
        dispatch(clearCart())
        dispatch(showToast({ message: 'Order placed successfully! 🎉', type: 'success' }))
        navigate('/orders?success=1')
      },
      prefill: { name: address.name, email: address.email, contact: address.phone },
      theme: { color: '#D4AF37' },
      modal: { ondismiss: () => setProcessing(false) },
    }
    const rzp = new window.Razorpay(options)
    rzp.on('payment.failed', () => {
      dispatch(showToast({ message: 'Payment failed. Please try again.', type: 'error' }))
      setProcessing(false)
    })
    rzp.open()
  }

  const handlePlaceOrder = () => {
    if (payMethod === 'razorpay') { handleRazorpay(); return }
    if (payMethod === 'cod') {
      setProcessing(true)
      setTimeout(() => {
        dispatch(clearCart())
        dispatch(showToast({ message: 'Order placed! COD payment on delivery.', type: 'success' }))
        navigate('/orders?success=1')
        setProcessing(false)
      }, 1000)
    }
  }

  if (items.length === 0) {
    navigate('/products')
    return null
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      {/* Header */}
      <div style={{ padding: '2rem 3rem', borderBottom: '0.5px solid var(--border)', background: 'var(--dark3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Secure Checkout</p>
          <h1 className="font-serif" style={{ fontSize: 28, fontWeight: 300 }}>Complete Your Order</h1>
        </div>
        {/* Stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: i <= step ? 'var(--gold)' : 'var(--dark4)',
                  color: i <= step ? 'var(--black)' : 'var(--muted)',
                  fontSize: 11, fontWeight: 600, border: i > step ? '0.5px solid var(--border)' : 'none',
                }}>
                  {i < step ? <i className="ti ti-check" style={{ fontSize: 12 }} /> : i + 1}
                </div>
                <span style={{ fontSize: 11, color: i === step ? 'var(--cream)' : 'var(--muted)', letterSpacing: '0.1em' }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div style={{ width: 32, height: 0.5, background: i < step ? 'var(--gold)' : 'var(--border)', margin: '0 8px' }} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 0, alignItems: 'start' }}>
        {/* Left: steps */}
        <div style={{ borderRight: '0.5px solid var(--border)', padding: '2.5rem' }}>

          {/* ── Step 0: Delivery ── */}
          {step === 0 && (
            <div>
              <SectionTitle>Delivery Address</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <InputField label="Full Name"   value={address.name}    onChange={v => onAddr('name', v)}    error={errors.name}    placeholder="Aryan Kumar" />
                <InputField label="Phone"       value={address.phone}   onChange={v => onAddr('phone', v)}   error={errors.phone}   placeholder="9XXXXXXXXX" type="tel" />
                <InputField label="Email" span={2} value={address.email} onChange={v => onAddr('email', v)} error={errors.email}   placeholder="you@email.com" type="email" />
                <InputField label="Address Line 1" span={2} value={address.line1} onChange={v => onAddr('line1', v)} error={errors.line1} placeholder="Street / Colony / House No." />
                <InputField label="Address Line 2 (optional)" span={2} value={address.line2} onChange={v => onAddr('line2', v)} placeholder="Landmark, Floor, etc." />
                <InputField label="City"     value={address.city}    onChange={v => onAddr('city', v)}    error={errors.city}    placeholder="Bhubaneswar" />
                <InputField label="State"    value={address.state}   onChange={v => onAddr('state', v)}   error={errors.state}   placeholder="Odisha" />
                <InputField label="Pincode"  value={address.pincode} onChange={v => onAddr('pincode', v)} error={errors.pincode} placeholder="751001" />
                <div>
                  <p style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Address Type</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['Home', 'Work', 'Other'].map(t => (
                      <button
                        key={t}
                        onClick={() => onAddr('type', t)}
                        style={{
                          padding: '6px 16px', fontSize: 11, cursor: 'pointer',
                          background: address.type === t ? 'var(--gold)' : 'transparent',
                          color:      address.type === t ? 'var(--black)' : 'var(--muted)',
                          border: `0.5px solid ${address.type === t ? 'var(--gold)' : 'var(--border)'}`,
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button
                className="btn-primary"
                style={{ marginTop: '2rem', padding: '0.85rem 2.5rem', fontSize: 11 }}
                onClick={() => { if (validateAddress()) setStep(1) }}
              >
                Continue to Payment <i className="ti ti-arrow-right" />
              </button>
            </div>
          )}

          {/* ── Step 1: Payment ── */}
          {step === 1 && (
            <div>
              <SectionTitle>Payment Method</SectionTitle>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                {[
                  { id: 'razorpay', label: 'Razorpay',      sub: 'UPI · Cards · Net Banking · Wallets', icon: 'ti-credit-card' },
                  { id: 'upi',      label: 'UPI (Direct)',   sub: 'Pay via any UPI app',                  icon: 'ti-qrcode' },
                  { id: 'cod',      label: 'Cash on Delivery', sub: 'Pay when your order arrives',        icon: 'ti-cash' },
                ].map(opt => (
                  <label
                    key={opt.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '1.25rem', cursor: 'pointer',
                      background: payMethod === opt.id ? 'rgba(212,175,55,0.06)' : 'var(--dark3)',
                      border: `0.5px solid ${payMethod === opt.id ? 'var(--gold)' : 'var(--border)'}`,
                      transition: 'all 0.15s',
                    }}
                  >
                    <input type="radio" name="payment" value={opt.id} checked={payMethod === opt.id} onChange={() => setPayMethod(opt.id)} style={{ accentColor: 'var(--gold)' }} />
                    <i className={`ti ${opt.icon}`} style={{ fontSize: 22, color: payMethod === opt.id ? 'var(--gold)' : 'var(--muted)' }} />
                    <div>
                      <p style={{ fontSize: 14, color: 'var(--cream)' }}>{opt.label}</p>
                      <p style={{ fontSize: 11, color: 'var(--muted)' }}>{opt.sub}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn-ghost" onClick={() => setStep(0)} style={{ fontSize: 10, padding: '0.8rem 1.5rem' }}>
                  <i className="ti ti-arrow-left" /> Back
                </button>
                <button className="btn-primary" onClick={() => setStep(2)} style={{ fontSize: 11, padding: '0.85rem 2.5rem' }}>
                  Review Order <i className="ti ti-arrow-right" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2: Review ── */}
          {step === 2 && (
            <div>
              <SectionTitle>Review Your Order</SectionTitle>

              {/* Delivery summary */}
              <div style={{ background: 'var(--dark3)', border: '0.5px solid var(--border)', padding: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)', marginBottom: 6 }}>DELIVERY TO</p>
                    <p style={{ fontSize: 14, color: 'var(--cream)', marginBottom: 2 }}>{address.name} · {address.phone}</p>
                    <p style={{ fontSize: 12, color: 'var(--muted)' }}>{address.line1}, {address.city}, {address.state} – {address.pincode}</p>
                  </div>
                  <button onClick={() => setStep(0)} style={{ fontSize: 11, color: 'var(--gold)', background: 'none', border: 'none', cursor: 'pointer' }}>Edit</button>
                </div>
              </div>

              {/* Items summary */}
              {items.map(item => (
                <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '0.5px solid var(--border-dim)' }}>
                  <div>
                    <p style={{ fontSize: 13, color: 'var(--cream)' }}>{item.name}</p>
                    <p style={{ fontSize: 11, color: 'var(--muted)' }}>Size: {item.size} · Qty: {item.qty}</p>
                  </div>
                  <span className="font-serif" style={{ fontSize: 18, color: 'var(--cream)' }}>{formatPrice(item.price * item.qty)}</span>
                </div>
              ))}

              <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                <button className="btn-ghost" onClick={() => setStep(1)} style={{ fontSize: 10, padding: '0.8rem 1.5rem' }}>
                  <i className="ti ti-arrow-left" /> Back
                </button>
                <button
                  className="btn-primary"
                  onClick={handlePlaceOrder}
                  disabled={processing}
                  style={{ flex: 1, justifyContent: 'center', fontSize: 12, padding: '0.9rem', opacity: processing ? 0.7 : 1 }}
                >
                  {processing
                    ? <><i className="ti ti-loader-2" style={{ animation: 'spin 1s linear infinite' }} /> Processing…</>
                    : <>{payMethod === 'razorpay' ? <><i className="ti ti-credit-card" /> Pay {formatPrice(total)}</> : <>Place Order — {formatPrice(total)}</>}</>
                  }
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: order summary */}
        <div style={{ padding: '2rem', position: 'sticky', top: 80 }}>
          <h2 className="font-serif" style={{ fontSize: 20, fontWeight: 300, marginBottom: '1.25rem' }}>Order Summary</h2>
          {items.map(item => (
            <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 12, color: 'var(--cream)' }}>{item.name}</p>
                <p style={{ fontSize: 11, color: 'var(--muted)' }}>Size {item.size} × {item.qty}</p>
              </div>
              <span style={{ fontSize: 13, color: 'var(--cream)' }}>{formatPrice(item.price * item.qty)}</span>
            </div>
          ))}
          <div style={{ borderTop: '0.5px solid var(--border)', marginTop: '1rem', paddingTop: '1rem' }}>
            {[
              ['Subtotal', formatPrice(subtotal), 'var(--cream)'],
              discount > 0 ? ['Discount', `−${formatPrice(discount)}`, 'var(--gold)'] : null,
              ['Shipping', shipping === 0 ? 'Free' : formatPrice(shipping), shipping === 0 ? 'var(--gold)' : 'var(--cream)'],
            ].filter(Boolean).map(([l, v, c]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{l}</span>
                <span style={{ fontSize: 12, color: c }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '0.5px solid var(--border)' }}>
              <span className="font-serif" style={{ fontSize: 16 }}>Total</span>
              <span className="font-serif" style={{ fontSize: 22, color: 'var(--gold)' }}>{formatPrice(total)}</span>
            </div>
          </div>
          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <i className="ti ti-shield-check" style={{ color: 'var(--gold)', fontSize: 16 }} />
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>256-bit SSL secured checkout</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function SectionTitle({ children }) {
  return (
    <h2 className="font-serif" style={{ fontSize: 22, fontWeight: 300, marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '0.5px solid var(--border-dim)' }}>
      {children}
    </h2>
  )
}

function InputField({ label, value, onChange, error, placeholder, type = 'text', span }) {
  return (
    <div style={{ gridColumn: span === 2 ? 'span 2' : undefined }}>
      <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.15em', color: error ? '#E24B4A' : 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%', background: 'var(--dark3)',
          border: `0.5px solid ${error ? '#E24B4A' : 'var(--border)'}`,
          padding: '0.75rem', color: 'var(--cream)', fontSize: 13, outline: 'none',
          transition: 'border-color 0.15s',
        }}
        onFocus={e => { if (!error) e.target.style.borderColor = 'rgba(212,175,55,0.5)' }}
        onBlur={e  => { if (!error) e.target.style.borderColor = 'var(--border)' }}
      />
      {error && <p style={{ fontSize: 11, color: '#E24B4A', marginTop: 4 }}>{error}</p>}
    </div>
  )
}
