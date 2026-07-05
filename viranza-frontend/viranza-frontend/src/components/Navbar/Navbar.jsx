import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleCart }    from '../../store/uiSlice.js'
import { selectCartCount } from '../../store/cartSlice.js'
import { selectWishlist } from '../../store/productSlice.js'

const NAV_LINKS = [
  { label: 'Men',         href: '/category/men' },
  { label: 'Women',       href: '/category/women' },
  { label: 'Unisex',      href: '/category/unisex' },
  { label: 'Accessories', href: '/category/accessories' },
  { label: 'Lookbook',    href: '/lookbook' },
]

export default function Navbar() {
  const dispatch   = useDispatch()
  const navigate   = useNavigate()
  const location   = useLocation()
  const cartCount    = useSelector(selectCartCount)
  const wishlistIds  = useSelector(selectWishlist)
  const [scrolled,    setScrolled]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [searchOpen,  setSearchOpen]  = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location])

  const handleSearch = e => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(10,10,10,0.97)' : 'rgba(10,10,10,0.85)',
          borderBottom: '0.5px solid var(--border)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* Search bar overlay */}
        {searchOpen && (
          <div className="absolute inset-0 z-10 flex items-center" style={{ background: 'var(--dark3)', padding: '0 2rem' }}>
            <form onSubmit={handleSearch} className="flex-1 flex items-center gap-4">
              <i className="ti ti-search" style={{ color: 'var(--gold)', fontSize: 18 }} />
              <input
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products, categories…"
                className="flex-1 bg-transparent outline-none text-cream"
                style={{ fontSize: 14, letterSpacing: '0.05em', border: 'none' }}
              />
              <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1.5rem', fontSize: 10 }}>Search</button>
            </form>
            <button
              onClick={() => setSearchOpen(false)}
              style={{ marginLeft: '1rem', color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}
            >
              <i className="ti ti-x" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between" style={{ padding: '0 2rem', height: 64 }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div>
              <span className="font-serif" style={{ fontSize: 22, color: 'var(--gold)', letterSpacing: '0.25em', fontWeight: 600 }}>
                VIRANZA
              </span>
              <span style={{ display: 'block', fontSize: 9, letterSpacing: '0.5em', color: 'var(--muted)', marginTop: -2, fontFamily: 'Inter, sans-serif' }}>
                ବିରାଞ୍ଜା
              </span>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(l => (
              <Link
                key={l.label}
                to={l.href}
                style={{
                  fontSize: 11,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: location.pathname === l.href ? 'var(--gold)' : 'var(--muted)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = location.pathname === l.href ? 'var(--gold)' : 'var(--muted)'}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSearchOpen(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 20 }}
              aria-label="Search"
            >
              <i className="ti ti-search" />
            </button>
            <Link to="/wishlist" style={{ color: 'var(--muted)', fontSize: 20, position: 'relative' }} aria-label="Wishlist">
              <i className="ti ti-heart" />
              {wishlistIds.length > 0 && (
                <span style={{
                  position: 'absolute', top: -6, right: -6,
                  background: 'var(--gold)', color: 'var(--black)',
                  fontSize: 9, width: 16, height: 16, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600,
                }}>
                  {wishlistIds.length > 9 ? '9+' : wishlistIds.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => dispatch(toggleCart())}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}
              aria-label={`Cart (${cartCount} items)`}
            >
              <i className="ti ti-shopping-bag" style={{ color: 'var(--muted)', fontSize: 20 }} />
              {cartCount > 0 && (
                <span
                  style={{
                    position: 'absolute', top: -6, right: -6,
                    background: 'var(--gold)', color: 'var(--black)',
                    fontSize: 9, width: 16, height: 16, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 600,
                  }}
                >
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
            <Link
              to="/login"
              style={{ color: 'var(--muted)', fontSize: 20 }}
              aria-label="Account"
            >
              <i className="ti ti-user" />
            </Link>
            {/* Mobile hamburger */}
            <button
              className="md:hidden"
              onClick={() => setMobileOpen(o => !o)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 22 }}
              aria-label="Menu"
            >
              <i className={mobileOpen ? 'ti ti-x' : 'ti ti-menu-2'} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div style={{ background: 'var(--dark3)', borderTop: '0.5px solid var(--border)', padding: '1.5rem 2rem' }}>
            {NAV_LINKS.map(l => (
              <Link
                key={l.label}
                to={l.href}
                style={{
                  display: 'block', padding: '0.75rem 0',
                  fontSize: 13, letterSpacing: '0.2em',
                  textTransform: 'uppercase', color: 'var(--cream)',
                  textDecoration: 'none', borderBottom: '0.5px solid var(--border-dim)',
                }}
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
      {/* Spacer */}
      <div style={{ height: 64 }} />
    </>
  )
}
