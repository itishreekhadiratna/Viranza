import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setFilters, resetFilters, selectFilters } from '../../store/productSlice.js'

const SIZES   = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36']
const COLORS  = [
  { name: 'Black',  hex: '#0A0A0A' },
  { name: 'White',  hex: '#F5F5F0' },
  { name: 'Gold',   hex: '#D4AF37' },
  { name: 'Navy',   hex: '#1A1A2E' },
  { name: 'Maroon', hex: '#2D1B1B' },
  { name: 'Grey',   hex: '#888888' },
  { name: 'Olive',  hex: '#3B4A2F' },
  { name: 'Ivory',  hex: '#F5F5DC' },
]
const CATEGORIES = ['T-Shirts', 'Shirts', 'Hoodies', 'Jackets', 'Jeans', 'Trousers', 'Tops', 'Dresses', 'Kurtis', 'Co-Ords']
const SORT_OPTIONS = [
  { value: 'newest',       label: 'Newest First' },
  { value: 'price_asc',    label: 'Price: Low to High' },
  { value: 'price_desc',   label: 'Price: High to Low' },
  { value: 'rating',       label: 'Top Rated' },
  { value: 'bestseller',   label: 'Best Selling' },
]

function Section({ title, children }) {
  return (
    <div style={{ borderBottom: '0.5px solid var(--border-dim)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
      <p style={{ fontSize: 10, letterSpacing: '0.25em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
        {title}
      </p>
      {children}
    </div>
  )
}

export default function FilterSidebar({ onClose }) {
  const dispatch = useDispatch()
  const filters  = useSelector(selectFilters)

  const update = patch => dispatch(setFilters(patch))

  return (
    <aside
      style={{
        width: 240, flexShrink: 0,
        background: 'var(--dark3)',
        border: '0.5px solid var(--border)',
        padding: '1.5rem',
        height: 'fit-content',
        position: 'sticky',
        top: 80,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <p style={{ fontSize: 13, color: 'var(--cream)', fontWeight: 500 }}>Filters</p>
        <button
          onClick={() => dispatch(resetFilters())}
          style={{ fontSize: 10, color: 'var(--gold)', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em' }}
        >
          Reset All
        </button>
      </div>

      {/* Sort */}
      <Section title="Sort By">
        <select
          value={filters.sort}
          onChange={e => update({ sort: e.target.value })}
          style={{
            width: '100%', background: 'var(--dark2)', color: 'var(--cream)',
            border: '0.5px solid var(--border)', padding: '0.5rem', fontSize: 12,
            outline: 'none', cursor: 'pointer',
          }}
        >
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Section>

      {/* Gender */}
      <Section title="Gender">
        {['MEN', 'WOMEN', 'UNISEX'].map(g => (
          <label key={g} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer' }}>
            <input
              type="radio"
              name="gender"
              checked={filters.gender === g}
              onChange={() => update({ gender: filters.gender === g ? '' : g })}
              style={{ accentColor: 'var(--gold)' }}
            />
            <span style={{ fontSize: 12, color: filters.gender === g ? 'var(--cream)' : 'var(--muted)' }}>
              {g.charAt(0) + g.slice(1).toLowerCase()}
            </span>
          </label>
        ))}
      </Section>

      {/* Category */}
      <Section title="Category">
        <div style={{ maxHeight: 180, overflowY: 'auto' }}>
          {CATEGORIES.map(c => (
            <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={filters.category === c}
                onChange={() => update({ category: filters.category === c ? '' : c })}
                style={{ accentColor: 'var(--gold)' }}
              />
              <span style={{ fontSize: 12, color: filters.category === c ? 'var(--cream)' : 'var(--muted)' }}>{c}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Size */}
      <Section title="Size">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {SIZES.map(s => (
            <button
              key={s}
              onClick={() => update({ size: filters.size === s ? '' : s })}
              style={{
                padding: '4px 10px', fontSize: 10, cursor: 'pointer',
                background: filters.size === s ? 'var(--gold)' : 'transparent',
                color:      filters.size === s ? 'var(--black)' : 'var(--muted)',
                border: `0.5px solid ${filters.size === s ? 'var(--gold)' : 'rgba(255,255,255,0.12)'}`,
                letterSpacing: '0.05em',
                transition: 'all 0.15s',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </Section>

      {/* Color */}
      <Section title="Color">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {COLORS.map(c => (
            <button
              key={c.name}
              onClick={() => update({ color: filters.color === c.name ? '' : c.name })}
              title={c.name}
              style={{
                width: 22, height: 22, borderRadius: '50%',
                background: c.hex, cursor: 'pointer', padding: 0,
                border: filters.color === c.name
                  ? '2px solid var(--gold)'
                  : '1.5px solid rgba(255,255,255,0.15)',
                outline: 'none',
              }}
              aria-label={c.name}
              aria-pressed={filters.color === c.name}
            />
          ))}
        </div>
      </Section>

      {/* Price Range */}
      <Section title="Price Range">
        <div style={{ marginBottom: 8 }}>
          <input
            type="range"
            min={0} max={20000} step={500}
            value={filters.maxPrice}
            onChange={e => update({ maxPrice: +e.target.value })}
            style={{ width: '100%', accentColor: 'var(--gold)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)' }}>
            <span>₹0</span>
            <span style={{ color: 'var(--gold)' }}>Up to ₹{filters.maxPrice.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </Section>
    </aside>
  )
}
