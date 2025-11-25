import api from './api'

export const settingsService = {
  // Profile
  async getProfile() {
    const response = await api.get('/auth/me')
    return response.data
  },

  async updateProfile(data) {
    const response = await api.put('/auth/me', data)
    return response.data
  },

  // Security
  async changePassword(data) {
    const response = await api.put('/auth/me/password', data)
    return response.data
  },

  async enable2FA() {
    const response = await api.post('/auth/2fa/enable')
    return response.data
  },

  async disable2FA(code) {
    const response = await api.post('/auth/2fa/disable', { code })
    return response.data
  },

  async verify2FA(code) {
    const response = await api.post('/auth/2fa/verify', { code })
    return response.data
  },

  async getSessions() {
    const response = await api.get('/auth/sessions')
    return response.data
  },

  async revokeSession(sessionId) {
    const response = await api.delete(`/auth/sessions/${sessionId}`)
    return response.data
  },

  // Notifications
  async getNotificationPreferences() {
    const response = await api.get('/users/me/notifications')
    return response.data
  },

  async updateNotificationPreferences(data) {
    const response = await api.put('/users/me/notifications', data)
    return response.data
  },

  // Appearance
  async getAppearancePreferences() {
    const response = await api.get('/users/me/preferences')
    return response.data
  },

  async updateAppearancePreferences(data) {
    const response = await api.put('/users/me/preferences', data)
    return response.data
  },

  // Whitelabel
  async getWhitelabelConfig() {
    const response = await api.get('/admin/whitelabel')
    return response.data
  },

  async updateWhitelabelConfig(data) {
    const response = await api.put('/admin/whitelabel', data)
    return response.data
  },

  async uploadLogo(file) {
    const formData = new FormData()
    formData.append('logo', file)
    const response = await api.post('/admin/whitelabel/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  async uploadFavicon(file) {
    const formData = new FormData()
    formData.append('favicon', file)
    const response = await api.post('/admin/whitelabel/favicon', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
}
