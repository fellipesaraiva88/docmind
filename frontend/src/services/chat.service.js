import api from './api'

export const chatService = {
  // Conversations
  async listConversations(params = {}) {
    const response = await api.get('/conversations', { params })
    return response.data
  },

  async getConversation(id) {
    const response = await api.get(`/conversations/${id}`)
    return response.data
  },

  async createConversation(agentId) {
    const response = await api.post('/conversations', { agentId })
    return response.data
  },

  async updateConversation(id, data) {
    const response = await api.put(`/conversations/${id}`, data)
    return response.data
  },

  async deleteConversation(id) {
    const response = await api.delete(`/conversations/${id}`)
    return response.data
  },

  // Messages
  async sendMessage(conversationId, content) {
    const response = await api.post(`/conversations/${conversationId}/messages`, {
      content,
    })
    return response.data
  },

  async regenerateMessage(conversationId, messageId) {
    const response = await api.post(
      `/conversations/${conversationId}/messages/${messageId}/regenerate`
    )
    return response.data
  },

  async pinMessage(messageId, pinned) {
    const response = await api.put(`/conversations/messages/${messageId}/pin`, {
      pinned,
    })
    return response.data
  },

  async editMessage(messageId, content) {
    const response = await api.put(`/conversations/messages/${messageId}`, {
      content,
    })
    return response.data
  },

  // Sharing
  async shareConversation(id) {
    const response = await api.post(`/conversations/${id}/share`)
    return response.data
  },

  async unshareConversation(id) {
    const response = await api.delete(`/conversations/${id}/share`)
    return response.data
  },

  async getSharedConversation(token) {
    const response = await api.get(`/conversations/shared/${token}`)
    return response.data
  },

  // Export
  async exportConversation(id, format = 'json') {
    const response = await api.get(`/conversations/${id}/export`, {
      params: { format },
      responseType: format === 'json' ? 'json' : 'blob',
    })
    return response.data
  },
}
