import React, { useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectOrders, updateOrderStatus } from '../../store/adminSlice.js'
import DataTable from '../../components/DataTable/DataTable.jsx'
import Modal     from '../../components/Modal/Modal.jsx'
import { formatPrice, formatDate, statusBadgeClass, debounce } from '../../utils/helpers.js'

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Returned', 'Cancelled']
const TABS = ['All', ...STATUSES]

export default function Orders() {
  const dispatch = useDispatch()
  const orders   = useSelector(selectOrders)

  const [tab, setTab]       = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    let list = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date))
    if (tab !== 'All') list = list.filter(o => o.status === tab)
    if (search) list = list.filter(o => o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase()))
    return list
  }, [orders, tab, search])

  const tabCounts = useMemo(() => {
    const counts = { All: orders.length }
    STATUSES.forEach(s => { counts[s] = orders.filter(o => o.status === s).length })
    return counts
  }, [orders])

  const columns = [
    { key: 'id', label: 'Order ID', render: o => <span style={{ color: 'var(--gold)' }}>{o.id}</span> },
    {
      key: 'customer', label: 'Customer',
      render: o => (
        <div>
          <p style={{ fontSize: 13, color: 'var(--cream)' }}>{o.customer}</p>
          <p style={{ fontSize: 10.5, color: 'var(--muted)' }}>{o.email}</p>
        </div>
      ),
    },
    { key: 'items', label: 'Items', render: o => `${o.items} item${o.items > 1 ? 's' : ''}` },
    { key: 'amount', label: 'Amount', render: o => formatPrice(o.amount) },
    { key: 'paymentMethod', label: 'Payment' },
    { key: 'date', label: 'Date', render: o => formatDate(o.date) },
    { key: 'status', label: 'Status', render: o => <span className={`badge ${statusBadgeClass(o.status)}`}>{o.status}</span> },
    {
      key: 'actions', label: '', width: '70px',
      render: o => (
        <button className="btn-icon" onClick={() => setSelected(o)} aria-label="View order"><i className="ti ti-eye" style={{ fontSize: 14 }} /></button>
      ),
    },
  ]

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, marginBottom: '1.25rem', overflowX: 'auto', borderBottom: '0.5px solid var(--border)' }}>
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '0.75rem 1.1rem', fontSize: 12, whiteSpace: 'nowrap',
              background: 'none', border: 'none', cursor: 'pointer',
              color: tab === t ? 'var(--gold)' : 'var(--muted)',
              borderBottom: `2px solid ${tab === t ? 'var(--gold)' : 'transparent'}`,
              marginBottom: -1,
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {t}
            <span style={{
              fontSize: 10, padding: '1px 6px', borderRadius: 8,
              background: tab === t ? 'rgba(212,175,55,0.15)' : 'var(--dark4)',
              color: tab === t ? 'var(--gold)' : 'var(--muted)',
            }}>
              {tabCounts[t]}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="admin-card" style={{ padding: '1rem 1.5rem', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', maxWidth: 320 }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 15 }} />
          <input
            className="admin-input"
            style={{ paddingLeft: 36 }}
            placeholder="Search order ID or customer…"
            onChange={debounce(e => setSearch(e.target.value), 200)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: '0.5rem 1.5rem 1rem' }}>
        <DataTable columns={columns} data={filtered} pageSize={8} emptyMessage="No orders found" />
      </div>

      {/* Order detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.id} width={460}>
        {selected && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <p style={{ fontSize: 14, color: 'var(--cream)' }}>{selected.customer}</p>
                <p style={{ fontSize: 11.5, color: 'var(--muted)' }}>{selected.email}</p>
              </div>
              <span className={`badge ${statusBadgeClass(selected.status)}`}>{selected.status}</span>
            </div>

            <div className="admin-card" style={{ padding: '1rem', marginBottom: '1.25rem', background: 'var(--dark4)' }}>
              <Row label="Order Date" value={formatDate(selected.date)} />
              <Row label="Items" value={`${selected.items} item${selected.items > 1 ? 's' : ''}`} />
              <Row label="Payment Method" value={selected.paymentMethod} />
              <Row label="Delivery Address" value={selected.address} />
              <Row label="Total Amount" value={formatPrice(selected.amount)} gold />
            </div>

            <label style={{ display: 'block', fontSize: 10.5, letterSpacing: '0.1em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>
              Update Status
            </label>
            <select
              className="admin-select"
              value={selected.status}
              onChange={e => {
                dispatch(updateOrderStatus({ id: selected.id, status: e.target.value }))
                setSelected({ ...selected, status: e.target.value })
              }}
            >
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem' }} onClick={() => setSelected(null)}>
              Done
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Row({ label, value, gold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', fontSize: 12.5 }}>
      <span style={{ color: 'var(--muted)' }}>{label}</span>
      <span style={{ color: gold ? 'var(--gold)' : 'var(--cream)', fontWeight: gold ? 500 : 400 }}>{value}</span>
    </div>
  )
}
