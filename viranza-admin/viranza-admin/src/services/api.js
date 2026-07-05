import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/admin',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('vr_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('vr_admin_token')
      window.location.hash = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

export const dashboardApi = {
  getStats:       ()  => api.get('/dashboard/stats'),
  getMonthlySales:()  => api.get('/dashboard/monthly-sales'),
  getDailySales:  ()  => api.get('/dashboard/daily-sales'),
}

export const productApi = {
  getAll:    params       => api.get('/products', { params }),
  create:    data         => api.post('/products', data),
  update:    (id, data)   => api.put(`/products/${id}`, data),
  delete:    id           => api.delete(`/products/${id}`),
  bulkUpdate:data         => api.patch('/products/bulk', data),
}

export const orderApi = {
  getAll:        params      => api.get('/orders', { params }),
  getById:       id          => api.get(`/orders/${id}`),
  updateStatus:  (id, status)=> api.patch(`/orders/${id}/status`, { status }),
}

export const customerApi = {
  getAll: params => api.get('/customers', { params }),
  getById: id    => api.get(`/customers/${id}`),
}

// ─── Core catalogue API (real backend, shared with the customer app) ──────────
// Product CRUD + image endpoints live at /api/products (NOT /api/admin), so we
// use a dedicated instance pointed at the API root and attach the admin JWT.
export const core = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
})

core.interceptors.request.use(config => {
  const token = localStorage.getItem('vr_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// On auth failure, drop the token so the next request re-authenticates.
// An expired/invalid JWT yields 403 (not 401), so clear on both.
core.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status
    if (status === 401 || status === 403) localStorage.removeItem('vr_admin_token')
    return Promise.reject(err)
  }
)

export const authApi = {
  login: creds => core.post('/auth/login', creds),
}

export const catalogApi = {
  list:        params        => core.get('/products', { params }),
  detail:      slug          => core.get(`/products/${slug}`),
  categories:  ()            => core.get('/categories'),
  create:      data          => core.post('/products', data),
  update:      (id, data)    => core.patch(`/products/${id}`, data),
  remove:      id            => core.delete(`/products/${id}`),
  addVariant:  (id, data)    => core.post(`/products/${id}/variants`, data),
  uploadImage: (id, formData)=> core.post(`/products/${id}/images`, formData),
  deleteImage: imageId       => core.delete(`/products/images/${imageId}`),
}
