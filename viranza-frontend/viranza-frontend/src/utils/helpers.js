// Currency formatter (Indian Rupees)
export const formatPrice = amount =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

// Discount badge text
export const discountLabel = (original, current) =>
  original ? `${Math.round(((original - current) / original) * 100)}% off` : null

// Truncate text
export const truncate = (str, n) => str.length > n ? str.slice(0, n) + '…' : str

// Debounce
export const debounce = (fn, delay) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

// Star string
export const stars = rating => {
  const full  = Math.floor(rating)
  const half  = rating % 1 >= 0.5 ? 1 : 0
  const empty = 5 - full - half
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty)
}

// Generate a product SVG placeholder (for dev)
export const productColor = (gender) => {
  const map = { MEN: '#1A1A2E', WOMEN: '#2D1B1B', UNISEX: '#1A1A1A' }
  return map[gender] || '#1A1A1A'
}

// Razorpay loader
export const loadRazorpay = () =>
  new Promise(resolve => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload  = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

// Shipping calculator
export const getShipping = subtotal => {
  if (subtotal >= 999) return 0
  return 99
}

// ── Backend → UI product adapters ──────────────────────────────────────────────
// Maps the backend ProductSummary / ProductDetail payloads onto the exact shape
// the existing product components (cards, listing, detail) already consume, so the
// UI is unchanged while the data now comes from the API.
const badgeFor = p =>
  p.isBestSeller ? 'Best Seller'
  : p.isNew ? 'New'
  : (p.discountPercent > 0 ? `${p.discountPercent}% Off` : null)

export const mapApiProduct = p => {
  if (!p) return null
  const options = p.colorOptions || []
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    gender: p.gender,
    price: Number(p.price),
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
    discount: p.discountPercent || 0,
    rating: Number(p.avgRating ?? 0),
    reviewCount: p.reviewCount || 0,
    badge: badgeFor(p),
    colors: options.map(c => c.hex).filter(Boolean),
    colorNames: options.map(c => c.name),
    sizes: p.sizes || [],
    stock: p.sizeStock || {},
    image: p.image || null,
    isNew: !!p.isNew,
    isBestSeller: !!p.isBestSeller,
  }
}

export const mapApiProductDetail = p => {
  if (!p) return null
  const variants = p.variants || []
  const byColor = new Map()
  variants.forEach(v => { if (v.color && !byColor.has(v.color)) byColor.set(v.color, v.colorHex) })
  const sizes = [...new Set(variants.map(v => v.size))]
  const stock = {}
  variants.forEach(v => { stock[v.size] = (stock[v.size] || 0) + (v.stockQty || 0) })
  const primary = p.image
    || (p.images || []).find(i => i.primary)?.url
    || (p.images || [])[0]?.url
    || null
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    description: p.description,
    category: p.category,
    gender: p.gender,
    price: Number(p.price),
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
    discount: p.discountPercent || 0,
    rating: Number(p.avgRating ?? 0),
    reviewCount: p.reviewCount || 0,
    badge: badgeFor(p),
    colors: [...byColor.values()].filter(Boolean),
    colorNames: [...byColor.keys()],
    sizes,
    stock,
    image: primary,
    images: p.images || [],
    isNew: !!p.isNew,
    isBestSeller: !!p.isBestSeller,
  }
}

// Coupon validator
import { COUPONS } from './mockData.js'
export const validateCoupon = (code, subtotal) => {
  const coupon = COUPONS[code?.toUpperCase()]
  if (!coupon) return { valid: false, message: 'Invalid coupon code' }
  if (code === 'STYLE500' && subtotal < 3000)
    return { valid: false, message: 'Minimum order ₹3,000 required' }
  const discount = coupon.type === 'percent'
    ? Math.round(subtotal * coupon.discount / 100)
    : coupon.discount
  return { valid: true, discount, label: coupon.label }
}
