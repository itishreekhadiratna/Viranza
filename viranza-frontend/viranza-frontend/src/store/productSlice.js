import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api.js'
import { mapApiProduct, mapApiProductDetail } from '../utils/helpers.js'

export const fetchProducts = createAsyncThunk(
  'product/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await api.get('/products', { params })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to load products')
    }
  }
)

export const fetchProductBySlug = createAsyncThunk(
  'product/fetchOne',
  async (slug, { rejectWithValue }) => {
    try {
      const res = await api.get(`/products/${slug}`)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Product not found')
    }
  }
)

const productSlice = createSlice({
  name: 'product',
  initialState: {
    items:   [],
    current: null,
    currentError: null,
    total:   0,
    loading: false,
    error:   null,
    filters: {
      gender:   '',
      category: '',
      size:     '',
      color:    '',
      minPrice: 0,
      maxPrice: 20000,
      sort:     'newest',
    },
    wishlist: JSON.parse(localStorage.getItem('vr_wishlist') || '[]'),
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload }
    },
    resetFilters(state) {
      state.filters = { gender: '', category: '', size: '', color: '', minPrice: 0, maxPrice: 20000, sort: 'newest' }
    },
    toggleWishlist(state, action) {
      const id = action.payload
      const idx = state.wishlist.indexOf(id)
      if (idx === -1) state.wishlist.push(id)
      else            state.wishlist.splice(idx, 1)
      localStorage.setItem('vr_wishlist', JSON.stringify(state.wishlist))
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending,   s => { s.loading = true;  s.error = null })
      .addCase(fetchProducts.fulfilled, (s, a) => {
        const page = a.payload?.data || {}
        s.loading = false
        s.items = (page.content || []).map(mapApiProduct)
        s.total = page.totalElements || 0
      })
      .addCase(fetchProducts.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchProductBySlug.pending,   s => { s.loading = true;  s.current = null; s.currentError = null })
      .addCase(fetchProductBySlug.fulfilled, (s, a) => { s.loading = false; s.current = mapApiProductDetail(a.payload?.data); s.currentError = null })
      .addCase(fetchProductBySlug.rejected,  (s, a) => { s.loading = false; s.currentError = a.payload || 'Failed to load product' })
  },
})

export const { setFilters, resetFilters, toggleWishlist } = productSlice.actions
export const selectProducts = s => s.product.items
export const selectCurrent  = s => s.product.current
export const selectCurrentError = s => s.product.currentError
export const selectFilters  = s => s.product.filters
export const selectWishlist = s => s.product.wishlist
export default productSlice.reducer
