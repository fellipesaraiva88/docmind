import { create } from 'zustand'
import { authService } from '../services/auth.service'

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  checkAuth: async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      set({ isLoading: false, isAuthenticated: false })
      return
    }

    try {
      const user = await authService.getProfile()
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error) {
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      set({ isLoading: false, isAuthenticated: false })
    }
  },

  login: async (email, password) => {
    try {
      set({ error: null })
      const { user, token, refreshToken } = await authService.login({ email, password })
      localStorage.setItem('token', token)
      localStorage.setItem('refreshToken', refreshToken)
      set({ user, isAuthenticated: true })
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Login failed'
      set({ error: message })
      return { success: false, error: message }
    }
  },

  register: async (email, password, name) => {
    try {
      set({ error: null })
      const { user, token, refreshToken } = await authService.register({ email, password, name })
      localStorage.setItem('token', token)
      localStorage.setItem('refreshToken', refreshToken)
      set({ user, isAuthenticated: true })
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Registration failed'
      set({ error: message })
      return { success: false, error: message }
    }
  },

  logout: async () => {
    await authService.logout()
    set({ user: null, isAuthenticated: false })
  },

  updateProfile: async (data) => {
    try {
      const user = await authService.updateProfile(data)
      set({ user: { ...get().user, ...user } })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.error?.message }
    }
  },

  setTokens: (token, refreshToken) => {
    localStorage.setItem('token', token)
    localStorage.setItem('refreshToken', refreshToken)
  },

  clearError: () => set({ error: null }),
}))
