import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('vr_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('vr_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ─── Convenience wrappers ─────────────────────────────────────────────────────

export const productApi = {
  getAll:    params  => api.get('/products', { params }),
  getBySlug: slug    => api.get(`/products/${slug}`),
  getTrending:  ()   => api.get('/products/trending'),
  getNewArrivals:()  => api.get('/products/new-arrivals'),
  getBestSellers:()  => api.get('/products/best-sellers'),
  getSimilar: id     => api.get(`/products/${id}/similar`),
  getCategories: ()  => api.get('/categories'),
}

export const cartApi = {
  get:           ()           => api.get('/cart'),
  addItem:       item         => api.post('/cart/items', item),
  updateItem:    (id, qty)    => api.patch(`/cart/items/${id}`, { qty }),
  removeItem:    id           => api.delete(`/cart/items/${id}`),
  applyCoupon:   code         => api.post('/cart/coupon', { code }),
}

export const orderApi = {
  create:        data         => api.post('/orders', data),
  getAll:        ()           => api.get('/orders'),
  getById:       id           => api.get(`/orders/${id}`),
  track:         id           => api.get(`/orders/${id}/track`),
  cancel:        id           => api.post(`/orders/${id}/cancel`),
  returnOrder:   id           => api.post(`/orders/${id}/return`),
}

export const paymentApi = {
  createRazorpay: amount      => api.post('/payments/razorpay/create', { amount }),
  verifyRazorpay: data        => api.post('/payments/razorpay/verify', data),
}

export const authApi = {
  login:         creds        => api.post('/auth/login', creds),
  register:      data         => api.post('/auth/register', data),
  verifyOtp:     (email, otp) => api.post('/auth/verify-otp', { email, otp }),
  forgotPassword:email        => api.post('/auth/forgot-password', { email }),
  me:            ()           => api.get('/auth/me'),
}

export const reviewApi = {
  getForProduct: id           => api.get(`/products/${id}/reviews`),
  create:        data         => api.post('/reviews', data),
}
