import api from './api'

export const workspacesService = {
  async list(params = {}) {
    const response = await api.get('/workspaces', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/workspaces/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/workspaces', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/workspaces/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/workspaces/${id}`)
    return response.data
  },

  async transferOwnership(id, newOwnerId) {
    const response = await api.post(`/workspaces/${id}/transfer`, { newOwnerId })
    return response.data
  },

  // Members
  async listMembers(id) {
    const response = await api.get(`/workspaces/${id}/members`)
    return response.data
  },

  async addMember(id, userId, role = 'member') {
    const response = await api.post(`/workspaces/${id}/members`, { userId, role })
    return response.data
  },

  async updateMemberRole(id, userId, role) {
    const response = await api.put(`/workspaces/${id}/members/${userId}/role`, { role })
    return response.data
  },

  async removeMember(id, userId) {
    const response = await api.delete(`/workspaces/${id}/members/${userId}`)
    return response.data
  },

  async leave(id) {
    const response = await api.post(`/workspaces/${id}/leave`)
    return response.data
  },

  // Invites
  async listInvites(id) {
    const response = await api.get(`/workspaces/${id}/invites`)
    return response.data
  },

  async createInvite(id, email, role = 'member') {
    const response = await api.post(`/workspaces/${id}/invites`, { email, role })
    return response.data
  },

  async cancelInvite(id, inviteId) {
    const response = await api.delete(`/workspaces/${id}/invites/${inviteId}`)
    return response.data
  },

  async getInvite(token) {
    const response = await api.get(`/workspaces/invites/${token}`)
    return response.data
  },

  async acceptInvite(token) {
    const response = await api.post(`/workspaces/invites/${token}/accept`)
    return response.data
  },
}
