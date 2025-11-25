import api from './api'

export const authService = {
  async register(data) {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  async login(data) {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  async logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
  },

  async getProfile() {
    const response = await api.get('/auth/me')
    return response.data
  },

  async updateProfile(data) {
    const response = await api.put('/auth/me', data)
    return response.data
  },

  async changePassword(data) {
    const response = await api.put('/auth/me/password', data)
    return response.data
  },

  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  },

  async resetPassword(token, password) {
    const response = await api.post('/auth/reset-password', { token, password })
    return response.data
  },

  getGoogleAuthUrl() {
    return '/api/v1/auth/google'
  },
}
