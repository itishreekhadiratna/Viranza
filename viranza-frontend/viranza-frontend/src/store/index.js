import { configureStore } from '@reduxjs/toolkit'
import cartReducer    from './cartSlice.js'
import authReducer    from './authSlice.js'
import productReducer from './productSlice.js'
import uiReducer      from './uiSlice.js'

export const store = configureStore({
  reducer: {
    cart:    cartReducer,
    auth:    authReducer,
    product: productReducer,
    ui:      uiReducer,
  },
})
