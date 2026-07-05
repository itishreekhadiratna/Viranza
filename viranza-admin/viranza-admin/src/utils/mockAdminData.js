// ─── Dashboard stats ───────────────────────────────────────────────────────
export const DASHBOARD_STATS = {
  totalRevenue:    1284650,
  revenueChange:   12.4,
  totalOrders:     1847,
  ordersChange:    8.2,
  totalCustomers:  6203,
  customersChange: 15.6,
  totalProducts:   536,
  productsChange:  3.1,
}

export const MONTHLY_SALES = [
  { month: 'Jan', revenue: 78000,  orders: 142 },
  { month: 'Feb', revenue: 92000,  orders: 168 },
  { month: 'Mar', revenue: 86500,  orders: 155 },
  { month: 'Apr', revenue: 104200, orders: 191 },
  { month: 'May', revenue: 118900, orders: 215 },
  { month: 'Jun', revenue: 109300, orders: 198 },
  { month: 'Jul', revenue: 132100, orders: 241 },
  { month: 'Aug', revenue: 145800, orders: 267 },
  { month: 'Sep', revenue: 128400, orders: 233 },
  { month: 'Oct', revenue: 156200, orders: 284 },
  { month: 'Nov', revenue: 172900, orders: 312 },
  { month: 'Dec', revenue: 198450, orders: 358 },
]

export const DAILY_SALES = [
  { day: 'Mon', revenue: 18200 },
  { day: 'Tue', revenue: 21400 },
  { day: 'Wed', revenue: 19800 },
  { day: 'Thu', revenue: 24600 },
  { day: 'Fri', revenue: 31200 },
  { day: 'Sat', revenue: 38900 },
  { day: 'Sun', revenue: 29700 },
]

export const CATEGORY_SALES = [
  { name: 'Men',         value: 38, color: '#4A90D9' },
  { name: 'Women',       value: 34, color: '#D4AF37' },
  { name: 'Unisex',      value: 18, color: '#4CAF7D' },
  { name: 'Accessories', value: 10, color: '#E8924A' },
]

export const ORDER_STATUS_BREAKDOWN = [
  { status: 'Delivered',  count: 1142, color: '#4CAF7D' },
  { status: 'Shipped',    count: 298,  color: '#4A90D9' },
  { status: 'Processing', count: 187,  color: '#D4AF37' },
  { status: 'Pending',    count: 94,   color: '#E8924A' },
  { status: 'Cancelled',  count: 88,   color: '#E24B4A' },
  { status: 'Returned',   count: 38,   color: '#888888' },
]

// ─── Products ──────────────────────────────────────────────────────────────
export const ADMIN_PRODUCTS = [
  { id: 1, name: 'Oversized Premium Hoodie', subtitle: 'Shadow Black', category: 'Hoodies', gender: 'UNISEX', price: 2499, stock: 37, sold: 312, status: 'active', sku: 'VRZ-HD-001', createdAt: '2026-01-15' },
  { id: 2, name: 'Gold Trim Co-Ord Set',     subtitle: 'Ivory',        category: 'Co-Ords', gender: 'WOMEN',  price: 3299, stock: 21, sold: 187, status: 'active', sku: 'VRZ-CO-002', createdAt: '2026-02-03' },
  { id: 3, name: 'Utility Cargo Jacket',     subtitle: 'Onyx',         category: 'Jackets', gender: 'MEN',    price: 4799, stock: 28, sold: 94,  status: 'active', sku: 'VRZ-JK-003', createdAt: '2026-01-28' },
  { id: 4, name: 'Structured Oversized Blazer', subtitle: 'Charcoal',  category: 'Jackets', gender: 'UNISEX', price: 5499, stock: 21, sold: 56,  status: 'active', sku: 'VRZ-BL-004', createdAt: '2026-03-11' },
  { id: 5, name: 'Ribbed Crop Top',          subtitle: 'Gold',         category: 'Tops',    gender: 'WOMEN',  price: 1299, stock: 41, sold: 231, status: 'active', sku: 'VRZ-TP-005', createdAt: '2026-01-09' },
  { id: 6, name: 'Slim-Fit Tailored Trousers', subtitle: 'Onyx',       category: 'Trousers',gender: 'MEN',    price: 2999, stock: 34, sold: 143, status: 'active', sku: 'VRZ-TR-006', createdAt: '2026-02-20' },
  { id: 7, name: 'Classic Denim Jacket',     subtitle: 'Indigo',       category: 'Jackets', gender: 'UNISEX', price: 3499, stock: 0,  sold: 78,  status: 'out_of_stock', sku: 'VRZ-JK-007', createdAt: '2026-01-02' },
  { id: 8, name: 'Pleated Maxi Dress',       subtitle: 'Emerald',      category: 'Dresses', gender: 'WOMEN',  price: 3899, stock: 14, sold: 62,  status: 'active', sku: 'VRZ-DR-008', createdAt: '2026-03-25' },
  { id: 9, name: 'Graphic Print Tee',        subtitle: 'White',        category: 'T-Shirts',gender: 'UNISEX', price: 999,  stock: 89, sold: 401, status: 'active', sku: 'VRZ-TS-009', createdAt: '2025-12-18' },
  { id: 10, name: 'Wool Blend Overcoat',     subtitle: 'Camel',        category: 'Jackets', gender: 'MEN',    price: 6999, stock: 8,  sold: 23,  status: 'draft', sku: 'VRZ-OC-010', createdAt: '2026-04-02' },
]

// ─── Orders ────────────────────────────────────────────────────────────────
const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Returned', 'Cancelled']
const NAMES = ['Aryan Khanna', 'Priya Sharma', 'Rahul Mishra', 'Sneha Patel', 'Vikram Singh', 'Ananya Das', 'Karthik Reddy', 'Meera Nair', 'Arjun Gupta', 'Divya Iyer', 'Rohan Verma', 'Kavya Menon']

export const ADMIN_ORDERS = Array.from({ length: 24 }, (_, i) => {
  const status = STATUSES[Math.floor(Math.random() * STATUSES.length) === 0 ? 0 : i % STATUSES.length]
  const items = Math.floor(Math.random() * 3) + 1
  const amount = (items * (1200 + Math.floor(Math.random() * 3500)))
  const date = new Date(2026, 5, 20 - Math.floor(i * 1.5))
  return {
    id: `VRZ${10234 + i}`,
    customer: NAMES[i % NAMES.length],
    email: `${NAMES[i % NAMES.length].toLowerCase().replace(' ', '.')}@email.com`,
    items,
    amount,
    status,
    paymentMethod: ['Razorpay', 'UPI', 'COD', 'Card'][i % 4],
    date: date.toISOString().slice(0, 10),
    address: ['Bhubaneswar, OD', 'Mumbai, MH', 'Bengaluru, KA', 'Delhi, DL', 'Pune, MH', 'Hyderabad, TG'][i % 6],
  }
})

// ─── Customers ─────────────────────────────────────────────────────────────
export const ADMIN_CUSTOMERS = NAMES.map((name, i) => ({
  id: i + 1,
  name,
  email: `${name.toLowerCase().replace(' ', '.')}@email.com`,
  phone: `+91 ${90000 + i * 137}${10000 + i * 91}`.slice(0, 13),
  totalOrders: Math.floor(Math.random() * 15) + 1,
  totalSpent: Math.floor(Math.random() * 45000) + 2000,
  joinedAt: `2025-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
  status: i % 7 === 0 ? 'inactive' : 'active',
  city: ['Bhubaneswar', 'Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'][i % 8],
}))

export const TOP_PRODUCTS = [
  { name: 'Graphic Print Tee',           sold: 401, revenue: 400599 },
  { name: 'Oversized Premium Hoodie',    sold: 312, revenue: 779688 },
  { name: 'Ribbed Crop Top',             sold: 231, revenue: 300069 },
  { name: 'Gold Trim Co-Ord Set',        sold: 187, revenue: 616913 },
  { name: 'Slim-Fit Tailored Trousers',  sold: 143, revenue: 428857 },
]
