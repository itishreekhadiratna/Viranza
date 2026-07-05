import React, { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams, useParams } from 'react-router-dom'
import FilterSidebar   from '../../components/FilterSidebar/FilterSidebar.jsx'
import ProductCard     from '../../components/ProductCard/ProductCard.jsx'
import { selectFilters, setFilters, resetFilters, fetchProducts, selectProducts } from '../../store/productSlice.js'

const GENDER_LABELS = { men: 'MEN', women: 'WOMEN', unisex: 'UNISEX', accessories: 'ACCESSORIES' }

export default function ProductListing() {
  const dispatch      = useDispatch()
  const { gender }    = useParams()
  const [searchParams] = useSearchParams()
  const filters       = useSelector(selectFilters)
  const products      = useSelector(selectProducts)
  const [view, setView]             = useState('grid')   // 'grid' | 'list'
  const [showMobileFilter, setShowMobileFilter] = useState(false)

  // Load the catalogue from the backend once
  useEffect(() => {
    dispatch(fetchProducts({ pageSize: 100 }))
  }, [dispatch])

  // Sync gender from URL param
  useEffect(() => {
    if (gender && GENDER_LABELS[gender]) {
      dispatch(setFilters({ gender: GENDER_LABELS[gender] }))
    } else {
      dispatch(setFilters({ gender: '' }))
    }
  }, [gender, dispatch])

  // Filter + sort products (client-side for mock; API-driven in production)
  const filteredProducts = useMemo(() => {
    let list = [...products]

    if (filters.gender)   list = list.filter(p => p.gender === filters.gender)
    if (filters.category) list = list.filter(p => p.category === filters.category)
    if (filters.size)     list = list.filter(p => p.sizes?.includes(filters.size))
    if (filters.color)    list = list.filter(p => p.colorNames?.includes(filters.color))
    list = list.filter(p => p.price <= filters.maxPrice)

    const q = searchParams.get('q')?.toLowerCase()
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))

    const filterParam = searchParams.get('filter')
    if (filterParam === 'new')        list = list.filter(p => p.isNew)
    if (filterParam === 'bestseller') list = list.filter(p => p.isBestSeller)

    switch (filters.sort) {
      case 'price_asc':  list.sort((a, b) => a.price - b.price); break
      case 'price_desc': list.sort((a, b) => b.price - a.price); break
      case 'rating':     list.sort((a, b) => b.rating - a.rating); break
      case 'bestseller': list.sort((a, b) => b.reviewCount - a.reviewCount); break
      default:           list.sort((a, b) => b.id - a.id)
    }
    return list
  }, [products, filters, searchParams])

  const pageTitle = gender
    ? (GENDER_LABELS[gender]?.charAt(0) + GENDER_LABELS[gender]?.slice(1).toLowerCase() + "'s Collection")
    : searchParams.get('q')
      ? `Search: "${searchParams.get('q')}"`
      : 'All Products'

  const activeFilterCount = [filters.gender, filters.category, filters.size, filters.color].filter(Boolean).length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)' }}>
      {/* Page header */}
      <div
        style={{
          padding: '3rem 3rem 2rem',
          borderBottom: '0.5px solid var(--border)',
          background: 'var(--dark3)',
        }}
      >
        <p className="eyebrow" style={{ marginBottom: 6 }}>VIRANZA Collection</p>
        <h1 className="font-serif" style={{ fontSize: 36, fontWeight: 300 }}>{pageTitle}</h1>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
          {filteredProducts.length} styles found
        </p>
      </div>

      {/* Mobile filter toggle */}
      <div
        className="md:hidden"
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1rem 1.5rem', borderBottom: '0.5px solid var(--border)',
        }}
      >
        <button
          onClick={() => setShowMobileFilter(o => !o)}
          className="btn-ghost"
          style={{ fontSize: 10, padding: '0.5rem 1rem' }}
        >
          <i className="ti ti-adjustments-horizontal" style={{ marginRight: 6 }} />
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setView('grid')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: view === 'grid' ? 'var(--gold)' : 'var(--muted)', fontSize: 18 }}>
            <i className="ti ti-layout-grid" />
          </button>
          <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: view === 'list' ? 'var(--gold)' : 'var(--muted)', fontSize: 18 }}>
            <i className="ti ti-list" />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 0 }}>
        {/* Sidebar — desktop always visible, mobile conditional */}
        <div className="hidden md:block" style={{ padding: '2rem 0 2rem 2rem' }}>
          <FilterSidebar />
        </div>
        {showMobileFilter && (
          <div style={{ padding: '1rem' }}>
            <FilterSidebar onClose={() => setShowMobileFilter(false)} />
          </div>
        )}

        {/* Main content */}
        <div style={{ flex: 1, padding: '2rem' }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            {/* Active filter chips */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {filters.gender && (
                <FilterChip label={filters.gender} onRemove={() => dispatch(setFilters({ gender: '' }))} />
              )}
              {filters.category && (
                <FilterChip label={filters.category} onRemove={() => dispatch(setFilters({ category: '' }))} />
              )}
              {filters.size && (
                <FilterChip label={`Size: ${filters.size}`} onRemove={() => dispatch(setFilters({ size: '' }))} />
              )}
              {filters.color && (
                <FilterChip label={filters.color} onRemove={() => dispatch(setFilters({ color: '' }))} />
              )}
              {activeFilterCount > 0 && (
                <button
                  onClick={() => dispatch(resetFilters())}
                  style={{ fontSize: 10, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em' }}
                >
                  Clear All
                </button>
              )}
            </div>

            {/* View toggle — desktop */}
            <div className="hidden md:flex" style={{ gap: 8 }}>
              <button onClick={() => setView('grid')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: view === 'grid' ? 'var(--gold)' : 'var(--muted)', fontSize: 20 }}>
                <i className="ti ti-layout-grid" />
              </button>
              <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: view === 'list' ? 'var(--gold)' : 'var(--muted)', fontSize: 20 }}>
                <i className="ti ti-list" />
              </button>
            </div>
          </div>

          {/* Grid / List */}
          {filteredProducts.length === 0 ? (
            <EmptyState onReset={() => dispatch(resetFilters())} />
          ) : view === 'grid' ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 1,
                background: 'var(--border)',
              }}
            >
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} view="grid" />)}
            </div>
          ) : (
            <div>
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} view="list" />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterChip({ label, onRemove }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: 'rgba(212,175,55,0.1)', border: '0.5px solid var(--gold)',
      padding: '3px 10px', fontSize: 10, color: 'var(--gold)', letterSpacing: '0.05em',
    }}>
      {label}
      <button onClick={onRemove} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gold)', fontSize: 12, padding: 0, lineHeight: 1 }}>×</button>
    </span>
  )
}

function EmptyState({ onReset }) {
  return (
    <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
      <i className="ti ti-search-off" style={{ fontSize: 48, color: 'var(--border)', display: 'block', marginBottom: '1rem' }} />
      <h3 className="font-serif" style={{ fontSize: 24, fontWeight: 300, marginBottom: '0.5rem' }}>No styles found</h3>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: '1.5rem' }}>Try adjusting your filters or search terms</p>
      <button className="btn-ghost" onClick={onReset} style={{ fontSize: 10 }}>Clear Filters</button>
    </div>
  )
}
