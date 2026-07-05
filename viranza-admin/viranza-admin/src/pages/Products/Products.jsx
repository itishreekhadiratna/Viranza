import React, { useState, useMemo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectProducts, fetchProducts, fetchCategories,
  createProduct, updateProduct, deleteProduct, showToast,
} from '../../store/adminSlice.js'
import DataTable from '../../components/DataTable/DataTable.jsx'
import Modal     from '../../components/Modal/Modal.jsx'
import { formatPrice, formatDate, statusBadgeClass, statusLabel, debounce } from '../../utils/helpers.js'

const CATEGORIES = ['T-Shirts', 'Shirts', 'Hoodies', 'Jackets', 'Jeans', 'Trousers', 'Tops', 'Dresses', 'Kurtis', 'Co-Ords']
const GENDERS    = ['MEN', 'WOMEN', 'UNISEX']
const STATUSES   = ['active', 'draft', 'out_of_stock']

const emptyForm = { name: '', subtitle: '', category: 'Hoodies', gender: 'UNISEX', price: '', stock: '', sku: '', status: 'active', imageFile: null }

export default function Products() {
  const dispatch  = useDispatch()
  const products  = useSelector(selectProducts)

  const [search, setSearch]       = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm]           = useState(emptyForm)
  const [saving, setSaving]       = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // Load catalogue + categories from the backend on mount
  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchCategories())
  }, [dispatch])

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
      const matchesGender = !genderFilter || p.gender === genderFilter
      const matchesStatus = !statusFilter || p.status === statusFilter
      return matchesSearch && matchesGender && matchesStatus
    })
  }, [products, search, genderFilter, statusFilter])

  const openAddModal = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true) }
  const openEditModal = p => { setForm({ ...p, imageFile: null }); setEditingId(p.id); setModalOpen(true) }

  const handleSave = async () => {
    if (!form.name || !form.price || !form.sku) {
      dispatch(showToast({ message: 'Name, price and SKU are required', type: 'error' }))
      return
    }
    setSaving(true)
    try {
      const action = editingId
        ? updateProduct({ id: editingId, form, imageFile: form.imageFile })
        : createProduct({ form, imageFile: form.imageFile })
      await dispatch(action).unwrap()
      dispatch(showToast({ message: editingId ? 'Product updated' : 'Product created', type: 'success' }))
      setModalOpen(false)
    } catch (err) {
      dispatch(showToast({ message: typeof err === 'string' ? err : 'Save failed', type: 'error' }))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async id => {
    try {
      await dispatch(deleteProduct(id)).unwrap()
      dispatch(showToast({ message: 'Product deleted', type: 'success' }))
    } catch (err) {
      dispatch(showToast({ message: typeof err === 'string' ? err : 'Delete failed', type: 'error' }))
    }
    setDeleteConfirm(null)
  }

  const columns = [
    {
      key: 'name', label: 'Product', width: '28%',
      render: p => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 46, background: 'var(--dark4)', border: '0.5px solid var(--border-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
            {p.image
              ? <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <i className="ti ti-hanger" style={{ fontSize: 16, color: 'var(--gold-dim)' }} />}
          </div>
          <div>
            <p style={{ fontSize: 13, color: 'var(--cream)' }}>{p.name}</p>
            <p style={{ fontSize: 11, color: 'var(--muted)' }}>{p.subtitle} · {p.sku}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Category', render: p => <span>{p.category} <span style={{ color: 'var(--muted)' }}>· {p.gender}</span></span> },
    { key: 'price', label: 'Price', render: p => formatPrice(p.price) },
    {
      key: 'stock', label: 'Stock',
      render: p => (
        <span style={{ color: p.stock === 0 ? 'var(--red)' : p.stock < 15 ? 'var(--orange)' : 'var(--cream)' }}>
          {p.stock} units
        </span>
      ),
    },
    { key: 'sold', label: 'Sold', render: p => p.sold },
    { key: 'status', label: 'Status', render: p => <span className={`badge ${statusBadgeClass(p.status)}`}>{statusLabel(p.status)}</span> },
    {
      key: 'actions', label: '', width: '110px',
      render: p => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn-icon" onClick={() => openEditModal(p)} aria-label="Edit"><i className="ti ti-edit" style={{ fontSize: 14 }} /></button>
          <button className="btn-icon" onClick={() => setDeleteConfirm(p)} aria-label="Delete"><i className="ti ti-trash" style={{ fontSize: 14 }} /></button>
        </div>
      ),
    },
  ]

  return (
    <div>
      {/* Toolbar */}
      <div className="admin-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 15 }} />
          <input
            className="admin-input"
            style={{ paddingLeft: 36 }}
            placeholder="Search by name or SKU…"
            onChange={debounce(e => setSearch(e.target.value), 200)}
          />
        </div>
        <select className="admin-select" style={{ width: 160 }} value={genderFilter} onChange={e => setGenderFilter(e.target.value)}>
          <option value="">All Genders</option>
          {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <select className="admin-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <button className="btn-primary" onClick={openAddModal}>
          <i className="ti ti-plus" style={{ fontSize: 14 }} /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: '0.5rem 1.5rem 1rem' }}>
        <DataTable columns={columns} data={filtered} pageSize={8} emptyMessage="No products match your filters" />
      </div>

      {/* Add / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Product' : 'Add New Product'} width={520}>
        <div style={{ display: 'grid', gap: '1rem' }}>
          <Field label="Product Name">
            <input className="admin-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Oversized Premium Hoodie" />
          </Field>
          <Field label="Subtitle / Variant">
            <input className="admin-input" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} placeholder="Shadow Black" />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Field label="Category">
              <select className="admin-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Gender">
              <select className="admin-select" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Field label="Price (₹)">
              <input type="number" className="admin-input" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="2499" />
            </Field>
            <Field label="Stock Quantity">
              <input type="number" className="admin-input" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="50" />
            </Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Field label="SKU">
              <input className="admin-input" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} placeholder="VRZ-HD-011" />
            </Field>
            <Field label="Status">
              <select className="admin-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </Field>
          </div>
          <Field label={editingId ? 'Replace Image (optional)' : 'Product Image'}>
            <input
              type="file"
              accept="image/*"
              className="admin-input"
              onChange={e => setForm({ ...form, imageFile: e.target.files?.[0] || null })}
            />
            {form.imageFile
              ? <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>Selected: {form.imageFile.name}</p>
              : (editingId && form.image
                  ? <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>Current image will be kept</p>
                  : null)}
          </Field>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : (editingId ? 'Save Changes' : 'Create Product')}
            </button>
            <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Product" width={400}>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
          Are you sure you want to delete <strong style={{ color: 'var(--cream)' }}>{deleteConfirm?.name}</strong>? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            className="btn-primary"
            style={{ flex: 1, justifyContent: 'center', background: 'var(--red)' }}
            onClick={() => handleDelete(deleteConfirm.id)}
          >
            Delete
          </button>
          <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setDeleteConfirm(null)}>
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 10.5, letterSpacing: '0.1em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  )
}
