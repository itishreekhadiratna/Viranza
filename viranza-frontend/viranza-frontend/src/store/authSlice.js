// ─── authSlice.js ──────────────────────────────────────────────────────────
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api.js'

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', credentials)
    localStorage.setItem('vr_token', res.data.token)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed')
  }
})

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed')
  }
})

const token = localStorage.getItem('vr_token')
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: token || null, loading: false, error: null },
  reducers: {
    logout(state) {
      state.user  = null
      state.token = null
      localStorage.removeItem('vr_token')
    },
    setUser(state, action) { state.user = action.payload },
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending,   s => { s.loading = true;  s.error = null })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.token = a.payload.token; s.user = a.payload.user })
      .addCase(login.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(register.pending,   s => { s.loading = true;  s.error = null })
      .addCase(register.fulfilled, s => { s.loading = false })
      .addCase(register.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
  },
})
export const { logout, setUser } = authSlice.actions
export const selectAuth  = s => s.auth
export const selectUser  = s => s.auth.user
export const selectToken = s => s.auth.token
export const authReducer = authSlice.reducer
export default authSlice.reducer
