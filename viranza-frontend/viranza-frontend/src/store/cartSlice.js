import { createSlice } from '@reduxjs/toolkit'

const stored = localStorage.getItem('viranza_cart')
const initialItems = stored ? JSON.parse(stored) : []

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items:   initialItems,
    coupon:  null,
    discount: 0,
  },
  reducers: {
    addToCart(state, action) {
      const { id, variantId, size, color, name, price, image, slug } = action.payload
      const key = `${id}-${variantId}`
      const existing = state.items.find(i => i.key === key)
      if (existing) {
        existing.qty += 1
      } else {
        state.items.push({ key, id, variantId, size, color, name, price, image, slug, qty: 1 })
      }
      localStorage.setItem('viranza_cart', JSON.stringify(state.items))
    },
    removeFromCart(state, action) {
      state.items = state.items.filter(i => i.key !== action.payload)
      localStorage.setItem('viranza_cart', JSON.stringify(state.items))
    },
    updateQty(state, action) {
      const { key, qty } = action.payload
      const item = state.items.find(i => i.key === key)
      if (item) {
        if (qty <= 0) {
          state.items = state.items.filter(i => i.key !== key)
        } else {
          item.qty = qty
        }
      }
      localStorage.setItem('viranza_cart', JSON.stringify(state.items))
    },
    clearCart(state) {
      state.items   = []
      state.coupon  = null
      state.discount = 0
      localStorage.removeItem('viranza_cart')
    },
    applyCoupon(state, action) {
      const { code, discount } = action.payload
      state.coupon   = code
      state.discount = discount
    },
    removeCoupon(state) {
      state.coupon   = null
      state.discount = 0
    },
  },
})

export const {
  addToCart, removeFromCart, updateQty,
  clearCart, applyCoupon, removeCoupon,
} = cartSlice.actions

// Selectors
export const selectCartItems    = s => s.cart.items
export const selectCartCount    = s => s.cart.items.reduce((n, i) => n + i.qty, 0)
export const selectCartSubtotal = s => s.cart.items.reduce((t, i) => t + i.price * i.qty, 0)
export const selectDiscount     = s => s.cart.discount
export const selectCoupon       = s => s.cart.coupon

export default cartSlice.reducer
