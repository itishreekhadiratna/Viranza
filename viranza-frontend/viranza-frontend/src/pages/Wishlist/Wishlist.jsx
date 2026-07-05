import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { selectWishlist, toggleWishlist, fetchProducts, selectProducts } from '../../store/productSlice.js'
import { addToCart } from '../../store/cartSlice.js'
import { openCart, showToast } from '../../store/uiSlice.js'
import { formatPrice } from '../../utils/helpers.js'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'

export default function Wishlist() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const wishlist  = useSelector(selectWishlist)
  const allProducts = useSelector(selectProducts)

  useEffect(() => {
    if (!allProducts.length) dispatch(fetchProducts({ pageSize: 100 }))
  }, [dispatch, allProducts.length])

  const products  = allProducts.filter(p => wishlist.includes(p.id))

  const handleRemove = (productId) => {
    dispatch(toggleWishlist(productId))
    dispatch(showToast({ message: 'Removed from wishlist', type: 'info' }))
  }

  const handleMoveToCart = (product) => {
    const defaultSize = product.sizes?.[0] || 'M'
    dispatch(addToCart({
      id: product.id,
      variantId: `${product.id}-${defaultSize}-0`,
      name: `${product.name} — ${product.subtitle}`,
      size: defaultSize,
      color: product.colorNames?.[0] || '',
      price: product.price,
      slug: product.slug,
      image: null,
    }))
    dispatch(toggleWishlist(product.id))
    dispatch(showToast({ message: `${product.name} moved to bag`, type: 'success' }))
    dispatch(openCart())
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--black)', padding: '3rem' }}>
      <p className="eyebrow" style={{ marginBottom: 6 }}>My Account</p>
      <h1 className="font-serif" style={{ fontSize: 32, fontWeight: 300, marginBottom: '0.5rem' }}>
        Wishlist
      </h1>
      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: '2.5rem' }}>
        {products.length} {products.length === 1 ? 'item' : 'items'} saved
      </p>

      {products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
          <i className="ti ti-heart" style={{ fontSize: 56, color: 'var(--border)', display: 'block', marginBottom: '1rem' }} />
          <h3 className="font-serif" style={{ fontSize: 24, fontWeight: 300, marginBottom: '0.5rem' }}>Your wishlist is empty</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: '2rem' }}>
            Save items you love by tapping the heart icon on any product
          </p>
          <button className="btn-primary" onClick={() => navigate('/products')}>
            Explore Collection
          </button>
        </div>
      ) : (
        <>
          {/* Move all to cart */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
            <button
              className="btn-ghost"
              style={{ fontSize: 10 }}
              onClick={() => products.forEach(p => handleMoveToCart(p))}
            >
              <i className="ti ti-shopping-bag" />Move All to Bag
            </button>
          </div>

          {/* Grid of wishlist items */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 1, background: 'var(--border)' }}>
            {products.map(product => (
              <div key={product.id} style={{ position: 'relative', background: 'var(--dark3)' }}>
                <ProductCard product={product} />
                {/* Wishlist-specific actions overlay */}
                <div style={{ padding: '0 1rem 1rem', display: 'flex', gap: 8 }}>
                  <button
                    className="btn-primary"
                    style={{ flex: 1, justifyContent: 'center', padding: '0.6rem', fontSize: 10 }}
                    onClick={() => handleMoveToCart(product)}
                  >
                    <i className="ti ti-shopping-bag" />Move to Bag
                  </button>
                  <button
                    onClick={() => handleRemove(product.id)}
                    style={{ width: 36, height: 36, background: 'transparent', border: '0.5px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444', fontSize: 16 }}
                    aria-label="Remove from wishlist"
                  >
                    <i className="ti ti-trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
