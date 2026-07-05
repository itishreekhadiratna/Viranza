import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectToken } from '../../store/authSlice.js'
import { formatPrice } from '../../utils/helpers.js'

// Mock orders for dev; replace with API call in production
const MOCK_ORDERS = [
  {
    id: 1001, orderNumber: 'VR1718234567AB', status: 'DELIVERED', paymentStatus: 'PAID',
    paymentMethod: 'RAZORPAY', totalAmount: 2499, itemCount: 1, couponCode: null,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    trackingId: 'DTDC987654321IN',
    items: [{ productName: 'Oversized Premium Hoodie — Shadow Black', size: 'L', quantity: 1, unitPrice: 2499, lineTotal: 2499, color: 'Shadow Black' }],
    shippingAddress: { name: 'Aryan Khanna', phone: '9876543210', line1: '14 Park Street', city: 'Bhubaneswar', state: 'Odisha', pincode: '751001' },
  },
  {
    id: 1002, orderNumber: 'VR1718345678CD', status: 'SHIPPED', paymentStatus: 'PAID',
    paymentMethod: 'UPI', totalAmount: 6598, itemCount: 2, couponCode: 'VIRANZA10',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    trackingId: 'BLUEDART123456789',
    items: [
      { productName: 'Gold Trim Co-Ord Set — Ivory', size: 'S', quantity: 1, unitPrice: 3299, lineTotal: 3299, color: 'Ivory' },
      { productName: 'Utility Cargo Jacket — Onyx', size: 'M', quantity: 1, unitPrice: 4799, lineTotal: 4799, color: 'Onyx' },
    ],
    shippingAddress: { name: 'Aryan Khanna', phone: '9876543210', line1: '14 Park Street', city: 'Bhubaneswar', state: 'Odisha', pincode: '751001' },
  },
  {
    id: 1003, orderNumber: 'VR1718456789EF', status: 'PENDING', paymentStatus: 'PENDING',
    paymentMethod: 'COD', totalAmount: 2499, itemCount: 1, couponCode: null,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    trackingId: null,
    items: [{ productName: 'Ribbed Crop Top — Gold', size: 'S', quantity: 1, unitPrice: 1299, lineTotal: 1299, color: 'Gold' }],
    shippingAddress: { name: 'Aryan Khanna', phone: '9876543210', line1: '14 Park Street', city: 'Bhubaneswar', state: 'Odisha', pincode: '751001' },
  },
]

const STATUS_STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED']

const STATUS_META = {
  PENDING:            { label: 'Pending',         color: '#F59E0B', icon: 'ti-clock' },
  CONFIRMED:          { label: 'Confirmed',        color: '#3B82F6', icon: 'ti-check' },
  PROCESSING:         { label: 'Processing',       color: '#8B5CF6', icon: 'ti-package' },
  SHIPPED:            { label: 'Shipped',          color: '#06B6D4', icon: 'ti-truck' },
  DELIVERED:          { label: 'Delivered',        color: '#22C55E', icon: 'ti-circle-check' },
  CANCELLED:          { label: 'Cancelled',        color: '#EF4444', icon: 'ti-circle-x' },
  RETURN_REQUESTED:   { label: 'Return Requested', color: '#F97316', icon: 'ti-arrow-back-up' },
  RETURNED:           { label: 'Returned',         color: '#6B7280', icon: 'ti-refresh' },
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.PENDING
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', fontSize: 10, letterSpacing: '0.1em',
      background: `${meta.color}18`, color: meta.color,
      border: `0.5px solid ${meta.color}40`,
    }}>
      <i className={`ti ${meta.icon}`} style={{ fontSize: 12 }} />
      {meta.label}
    </span>
  )
}

function OrderTracker({ status }) {
  const currentIdx = STATUS_STEPS.indexOf(status)
  if (currentIdx === -1) return null
  return (
    <div style={{ padding: '1.25rem 0' }}>
      <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 12 }}>Order Progress</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
        {STATUS_STEPS.map((step, i) => {
          const done   = i <= currentIdx
          const active = i === currentIdx
          return (
            <React.Fragment key={step}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: 12,
                  background: done ? 'var(--gold)' : 'var(--dark4)',
                  border: `1.5px solid ${done ? 'var(--gold)' : 'var(--border)'}`,
                  color: done ? 'var(--black)' : 'var(--muted)',
                  flexShrink: 0,
                  boxShadow: active ? '0 0 0 3px rgba(212,175,55,0.25)' : 'none',
                }}>
                  {done ? <i className="ti ti-check" /> : i + 1}
                </div>
                <span style={{ fontSize: 9, color: done ? 'var(--gold)' : 'var(--muted)', marginTop: 4, letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  {step === 'PROCESSING' ? 'Packing' : step.charAt(0) + step.slice(1).toLowerCase()}
                </span>
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div style={{ flex: 1, height: 1.5, background: i < currentIdx ? 'var(--gold)' : 'var(--border)', margin: '0 4px', marginBottom: 16 }} />
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const navigate   = useNavigate()
  const token      = useSelector(selectToken)
  const [selected, setSelected] = useState(null)
  const [filter,   setFilter]   = useState('ALL')

  useEffect(() => {
    if (!token) navigate('/login')
  }, [token, navigate])

  const filtered = filter === 'ALL'
    ? MOCK_ORDERS
    : MOCK_ORDERS.filter(o => o.status === filter)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)', padding: '3rem' }}>
      {/* Header */}
      <p className="eyebrow" style={{ marginBottom: 6 }}>My Account</p>
      <h1 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginBottom: '2rem' }}>My Orders</h1>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '0.5px solid var(--border)', marginBottom: '2rem' }}>
        {['ALL', 'PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '0.6rem 1.25rem', fontSize: 10, letterSpacing: '0.15em',
              textTransform: 'uppercase', background: 'none', border: 'none',
              cursor: 'pointer', marginBottom: -0.5,
              color: filter === f ? 'var(--gold)' : 'var(--muted)',
              borderBottom: `2px solid ${filter === f ? 'var(--gold)' : 'transparent'}`,
            }}
          >
            {f === 'ALL' ? 'All Orders' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
          <i className="ti ti-package-off" style={{ fontSize: 48, color: 'var(--border)', display: 'block', marginBottom: '1rem' }} />
          <h3 className="font-serif" style={{ fontSize: 22, fontWeight: 300, marginBottom: '0.5rem' }}>No orders found</h3>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>Looks like you have no {filter !== 'ALL' ? filter.toLowerCase() : ''} orders yet</p>
          <button className="btn-primary" onClick={() => navigate('/products')}>Shop Now</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.2fr' : '1fr', gap: '1.5rem' }}>
          {/* Orders list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: 'var(--border)' }}>
            {filtered.map(order => (
              <div
                key={order.id}
                onClick={() => setSelected(selected?.id === order.id ? null : order)}
                style={{
                  background: selected?.id === order.id ? 'var(--dark3)' : 'var(--dark2)',
                  padding: '1.5rem',
                  cursor: 'pointer',
                  borderLeft: selected?.id === order.id ? '2px solid var(--gold)' : '2px solid transparent',
                  transition: 'all .2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <p style={{ fontSize: 13, color: 'var(--cream)', fontWeight: 500, marginBottom: 2 }}>
                      #{order.orderNumber}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--muted)' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {' · '}{order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="font-serif" style={{ fontSize: 20, color: 'var(--gold)' }}>{formatPrice(order.totalAmount)}</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['PENDING', 'CONFIRMED'].includes(order.status) && (
                      <button
                        onClick={e => { e.stopPropagation(); alert('Cancel order — connect to API') }}
                        style={{ fontSize: 10, padding: '4px 10px', background: 'transparent', border: '0.5px solid #EF4444', color: '#EF4444', cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                    )}
                    {order.status === 'DELIVERED' && (
                      <button
                        onClick={e => { e.stopPropagation(); alert('Return — connect to API') }}
                        style={{ fontSize: 10, padding: '4px 10px', background: 'transparent', border: '0.5px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' }}
                      >
                        Return
                      </button>
                    )}
                    <i className={`ti ${selected?.id === order.id ? 'ti-chevron-up' : 'ti-chevron-right'}`}
                      style={{ color: 'var(--muted)', fontSize: 16, alignSelf: 'center' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order detail panel */}
          {selected && (
            <div style={{ background: 'var(--dark3)', border: '0.5px solid var(--border)', padding: '1.75rem', height: 'fit-content', position: 'sticky', top: 90 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                  <p className="eyebrow" style={{ marginBottom: 4 }}>Order Detail</p>
                  <p className="font-serif" style={{ fontSize: 18, fontWeight: 300 }}>#{selected.orderNumber}</p>
                </div>
                <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 20 }}>
                  <i className="ti ti-x" />
                </button>
              </div>

              {/* Tracker */}
              {!['CANCELLED', 'RETURN_REQUESTED', 'RETURNED'].includes(selected.status) && (
                <OrderTracker status={selected.status} />
              )}

              {/* Tracking ID */}
              {selected.trackingId && (
                <div style={{ background: 'rgba(212,175,55,0.08)', border: '0.5px solid var(--gold)', padding: '0.75rem 1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <i className="ti ti-truck" style={{ color: 'var(--gold)', fontSize: 16 }} />
                  <div>
                    <p style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 2, letterSpacing: '0.1em' }}>TRACKING ID</p>
                    <p style={{ fontSize: 13, color: 'var(--cream)', fontFamily: 'var(--font-mono)' }}>{selected.trackingId}</p>
                  </div>
                </div>
              )}

              {/* Items */}
              <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Items</p>
              {selected.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '0.5px solid var(--border-dim)', fontSize: 12 }}>
                  <span style={{ color: 'var(--cream)' }}>{item.productName} ({item.size}) × {item.quantity}</span>
                  <span style={{ color: 'var(--muted)' }}>{formatPrice(item.lineTotal)}</span>
                </div>
              ))}

              {/* Totals */}
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '0.5px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12, color: 'var(--muted)' }}>
                  <span>Payment</span><span style={{ color: 'var(--cream)' }}>{selected.paymentMethod}</span>
                </div>
                {selected.couponCode && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12, color: 'var(--muted)' }}>
                    <span>Coupon</span><span style={{ color: 'var(--gold)' }}>{selected.couponCode}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 8, paddingTop: 8, borderTop: '0.5px solid var(--border)' }}>
                  <span className="font-serif" style={{ fontSize: 15, color: 'var(--cream)' }}>Total</span>
                  <span className="font-serif" style={{ fontSize: 20, color: 'var(--gold)' }}>{formatPrice(selected.totalAmount)}</span>
                </div>
              </div>

              {/* Shipping address */}
              <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '0.5px solid var(--border)' }}>
                <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Delivered To</p>
                <p style={{ fontSize: 13, color: 'var(--cream)' }}>{selected.shippingAddress.name}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.8 }}>
                  {selected.shippingAddress.line1}<br />
                  {selected.shippingAddress.city}, {selected.shippingAddress.state} – {selected.shippingAddress.pincode}
                </p>
              </div>

              {/* Invoice button */}
              <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem', fontSize: 10 }}
                onClick={() => window.print()}>
                <i className="ti ti-file-invoice" />Download Invoice
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
