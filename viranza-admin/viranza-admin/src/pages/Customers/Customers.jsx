import React, { useState, useMemo } from 'react'
import { useSelector } from 'react-redux'
import { selectCustomers } from '../../store/adminSlice.js'
import DataTable from '../../components/DataTable/DataTable.jsx'
import Modal     from '../../components/Modal/Modal.jsx'
import { selectOrders } from '../../store/adminSlice.js'
import { formatPrice, formatDate, statusBadgeClass, debounce } from '../../utils/helpers.js'

export default function Customers() {
  const customers = useSelector(selectCustomers)
  const orders    = useSelector(selectOrders)
  const [search, setSearch]   = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    return customers.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = !statusFilter || c.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [customers, search, statusFilter])

  const customerOrders = selected ? orders.filter(o => o.customer === selected.name) : []

  const columns = [
    {
      key: 'name', label: 'Customer',
      render: c => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'var(--dark4)', border: '0.5px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, color: 'var(--gold)', fontWeight: 600, flexShrink: 0,
          }}>
            {c.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p style={{ fontSize: 13, color: 'var(--cream)' }}>{c.name}</p>
            <p style={{ fontSize: 10.5, color: 'var(--muted)' }}>{c.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'city', label: 'Location' },
    { key: 'totalOrders', label: 'Orders' },
    { key: 'totalSpent', label: 'Total Spent', render: c => formatPrice(c.totalSpent) },
    { key: 'joinedAt', label: 'Joined', render: c => formatDate(c.joinedAt) },
    { key: 'status', label: 'Status', render: c => <span className={`badge ${statusBadgeClass(c.status)}`}>{c.status}</span> },
    {
      key: 'actions', label: '', width: '70px',
      render: c => <button className="btn-icon" onClick={() => setSelected(c)} aria-label="View customer"><i className="ti ti-eye" style={{ fontSize: 14 }} /></button>,
    },
  ]

  return (
    <div>
      <div className="admin-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 15 }} />
          <input
            className="admin-input"
            style={{ paddingLeft: 36 }}
            placeholder="Search by name or email…"
            onChange={debounce(e => setSearch(e.target.value), 200)}
          />
        </div>
        <select className="admin-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="admin-card" style={{ padding: '0.5rem 1.5rem 1rem' }}>
        <DataTable columns={columns} data={filtered} pageSize={8} emptyMessage="No customers found" />
      </div>

      {/* Customer detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name} width={480}>
        {selected && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1.5rem' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: 'var(--dark4)', border: '0.5px solid var(--gold)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, color: 'var(--gold)', fontWeight: 600,
              }}>
                {selected.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p style={{ fontSize: 16, color: 'var(--cream)' }}>{selected.name}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>{selected.email}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>{selected.phone}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Stat label="Orders" value={selected.totalOrders} />
              <Stat label="Total Spent" value={formatPrice(selected.totalSpent)} />
              <Stat label="Member Since" value={formatDate(selected.joinedAt)} small />
            </div>

            <p style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              Order History
            </p>
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {customerOrders.length === 0 ? (
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>No orders yet</p>
              ) : (
                customerOrders.map(o => (
                  <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '0.5px solid var(--border-dim)' }}>
                    <div>
                      <p style={{ fontSize: 12.5, color: 'var(--gold)' }}>{o.id}</p>
                      <p style={{ fontSize: 10.5, color: 'var(--muted)' }}>{formatDate(o.date)}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: 12.5, color: 'var(--cream)' }}>{formatPrice(o.amount)}</p>
                      <span className={`badge ${statusBadgeClass(o.status)}`} style={{ fontSize: 9 }}>{o.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Stat({ label, value, small }) {
  return (
    <div className="admin-card" style={{ padding: '0.85rem', textAlign: 'center', background: 'var(--dark4)' }}>
      <p style={{ fontSize: small ? 12 : 16, color: 'var(--gold)', fontWeight: 500, marginBottom: 2 }}>{value}</p>
      <p style={{ fontSize: 9.5, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{label}</p>
    </div>
  )
}
