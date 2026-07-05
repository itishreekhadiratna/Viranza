// NOTE: Product data is no longer hardcoded here. The customer frontend loads
// every product from the backend API (GET /api/products). The remaining mock
// exports below are non-product UI copy (categories tiles, testimonials,
// lookbook, coupon labels) that are not part of the product catalogue.

export const MOCK_CATEGORIES = [
  { id: 1, name: 'Men',         slug: 'men',         count: 128, icon: 'ti-shirt' },
  { id: 2, name: 'Women',       slug: 'women',       count: 196, icon: 'ti-dress' },
  { id: 3, name: 'Unisex',      slug: 'unisex',      count: 84,  icon: 'ti-hanger' },
  { id: 4, name: 'Accessories', slug: 'accessories', count: 62,  icon: 'ti-sunglasses' },
]

export const MOCK_REVIEWS = [
  { id: 1, user: 'Aryan Khanna', initials: 'AK', rating: 5, text: 'VIRANZA changed how I dress. The hoodie quality is insane for the price — feels like luxury without the guilt.', product: 'Oversized Hoodie', size: 'L', verified: true, date: '2 weeks ago' },
  { id: 2, user: 'Priya Sharma', initials: 'PS', rating: 5, text: 'The co-ord set is everything. Fits perfectly, ships fast, and I got so many compliments wearing it to college.', product: 'Co-Ord Set', size: 'S', verified: true, date: '1 month ago' },
  { id: 3, user: 'Rahul Mishra', initials: 'RM', rating: 4, text: 'Best streetwear brand in India right now. The cargo jacket is fire — super minimal branding which I love.', product: 'Cargo Jacket', size: 'M', verified: true, date: '3 weeks ago' },
]

export const LOOKBOOK_COLLECTIONS = [
  { id: 1, title: 'Street Luxe', subtitle: 'Summer 2026', tag: 'MAIN', color: '#1A1A1A' },
  { id: 2, title: 'Oversized Essentials', subtitle: 'Unisex Drop', tag: 'UNISEX', color: '#0F0F0F' },
  { id: 3, title: 'Gold Edition', subtitle: "Women's Collection", tag: 'WOMEN', color: '#141414' },
]

export const COUPONS = {
  'VIRANZA10': { discount: 10, type: 'percent', label: '10% off your order' },
  'FIRST200':  { discount: 200, type: 'flat', label: '₹200 off first order' },
  'STYLE500':  { discount: 500, type: 'flat', label: '₹500 off orders above ₹3000' },
}
