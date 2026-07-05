import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    cartOpen:  false,
    toast:     null,   // { message, type }
    authModal: false,
  },
  reducers: {
    openCart(state)  { state.cartOpen = true  },
    closeCart(state) { state.cartOpen = false },
    toggleCart(state){ state.cartOpen = !state.cartOpen },
    showToast(state, action) {
      state.toast = action.payload   // { message, type: 'success'|'error'|'info' }
    },
    clearToast(state) { state.toast = null },
    openAuthModal(state)  { state.authModal = true  },
    closeAuthModal(state) { state.authModal = false },
  },
})

export const { openCart, closeCart, toggleCart, showToast, clearToast, openAuthModal, closeAuthModal } = uiSlice.actions
export const selectCartOpen  = s => s.ui.cartOpen
export const selectToast     = s => s.ui.toast
export const selectAuthModal = s => s.ui.authModal
export default uiSlice.reducer
