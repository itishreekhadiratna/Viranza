import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { ADMIN_ORDERS, ADMIN_CUSTOMERS } from '../utils/mockAdminData.js'
import { authApi, catalogApi } from '../services/api.js'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const errMsg = err => err?.response?.data?.message || err?.message || 'Request failed'

// Backend ProductSummary → admin table row shape
const toAdminRow = p => ({
  id:       p.id,
  name:     p.name,
  subtitle: p.subtitle || '',
  slug:     p.slug,
  category: p.category || '',
  gender:   p.gender,
  price:    Number(p.price),
  stock:    Object.values(p.sizeStock || {}).reduce((a, b) => a + (b || 0), 0),
  sku:      p.skuPrefix || '',
  sold:     p.unitsSold || 0,
  status:   (p.status || 'ACTIVE').toLowerCase(),
  image:    p.image || null,
})

const resolveCategoryId = (categories, name, gender) => {
  const matches = categories.filter(c => c.name === name)
  if (!matches.length) return null
  return (matches.find(c => c.gender === gender) || matches[0]).id
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
// Always obtain a fresh token before a mutation. A stored access token expires
// after ~15 min and an expired JWT is rejected with 403 (not 401), so trusting a
// cached token caused "nothing gets created". Logging in fresh avoids that.
export const ensureAuth = createAsyncThunk('admin/ensureAuth', async (_, { rejectWithValue }) => {
  const email    = import.meta.env.VITE_ADMIN_EMAIL    || 'admin@viranza.com'
  const password = import.meta.env.VITE_ADMIN_PASSWORD || 'Admin@1234'
  try {
    const res = await authApi.login({ email, password })
    const token = res.data.data.accessToken
    localStorage.setItem('vr_admin_token', token)
    return token
  } catch (err) {
    return rejectWithValue('Admin authentication failed — ' + errMsg(err))
  }
})

// ─── Reads ──────────────────────────────────────────────────────────────────
export const fetchCategories = createAsyncThunk('admin/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    const res = await catalogApi.categories()
    return res.data.data || []
  } catch (err) {
    return rejectWithValue(errMsg(err))
  }
})

export const fetchProducts = createAsyncThunk('admin/fetchProducts', async (_, { rejectWithValue }) => {
  try {
    const res = await catalogApi.list({ pageSize: 200 })
    return (res.data.data.content || []).map(toAdminRow)
  } catch (err) {
    return rejectWithValue(errMsg(err))
  }
})

// ─── Mutations (each refreshes the list on success) ─────────────────────────
export const createProduct = createAsyncThunk(
  'admin/createProduct',
  async ({ form, imageFile }, { getState, dispatch, rejectWithValue }) => {
    try {
      await dispatch(ensureAuth()).unwrap()
      const categories = getState().admin.categories
      const res = await catalogApi.create({
        name:          form.name,
        subtitle:      form.subtitle || null,
        description:   form.description || null,
        categoryId:    resolveCategoryId(categories, form.category, form.gender),
        gender:        form.gender,
        basePrice:     Number(form.price),
        originalPrice: null,
        skuPrefix:     form.sku,
      })
      const product = res.data.data
      // Upload the image FIRST (right after create) so it is never skipped by a
      // later failing step — the image is required by the workflow.
      if (imageFile) {
        const fd = new FormData()
        fd.append('file', imageFile)
        fd.append('primary', 'true')
        await catalogApi.uploadImage(product.id, fd)
      }
      // Stock variant is best-effort: a duplicate SKU must not block the product/image.
      const stock = Number(form.stock) || 0
      if (stock > 0) {
        try {
          await catalogApi.addVariant(product.id, {
            size:     'M',
            color:    form.subtitle || 'Default',
            colorHex: '#111111',
            stockQty: stock,
            sku:      `${form.sku}-M`,
          })
        } catch (_) { /* non-fatal: product + image already saved */ }
      }
      await dispatch(fetchProducts())
      return product
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

export const updateProduct = createAsyncThunk(
  'admin/updateProduct',
  async ({ id, form, imageFile }, { getState, dispatch, rejectWithValue }) => {
    try {
      await dispatch(ensureAuth()).unwrap()
      const categories = getState().admin.categories
      await catalogApi.update(id, {
        name:        form.name,
        subtitle:    form.subtitle || null,
        description: form.description || null,
        categoryId:  resolveCategoryId(categories, form.category, form.gender),
        gender:      form.gender,
        basePrice:   Number(form.price),
        status:      (form.status || 'active').toUpperCase(),
      })
      if (imageFile) {
        const fd = new FormData()
        fd.append('file', imageFile)
        fd.append('primary', 'true')
        await catalogApi.uploadImage(id, fd)
      }
      await dispatch(fetchProducts())
      return id
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

export const deleteProduct = createAsyncThunk(
  'admin/deleteProduct',
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await dispatch(ensureAuth()).unwrap()
      await catalogApi.remove(id)
      await dispatch(fetchProducts())
      return id
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    products:       [],
    categories:     [],
    orders:         ADMIN_ORDERS,
    customers:      ADMIN_CUSTOMERS,
    productsLoading: false,
    productsError:   null,
    sidebarOpen:    true,
    toast:          null,
  },
  reducers: {
    updateOrderStatus(state, action) {
      const { id, status } = action.payload
      const order = state.orders.find(o => o.id === id)
      if (order) order.status = status
    },
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen },
    showToast(state, action) { state.toast = action.payload },
    clearToast(state) { state.toast = null },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending,   s => { s.productsLoading = true;  s.productsError = null })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.productsLoading = false; s.products = a.payload })
      .addCase(fetchProducts.rejected,  (s, a) => { s.productsLoading = false; s.productsError = a.payload })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.categories = a.payload })
  },
})

export const { updateOrderStatus, toggleSidebar, showToast, clearToast } = adminSlice.actions

export const selectProducts        = s => s.admin.products
export const selectCategories      = s => s.admin.categories
export const selectProductsLoading = s => s.admin.productsLoading
export const selectOrders          = s => s.admin.orders
export const selectCustomers       = s => s.admin.customers
export const selectSidebarOpen     = s => s.admin.sidebarOpen
export const selectToast           = s => s.admin.toast

export default adminSlice.reducer
