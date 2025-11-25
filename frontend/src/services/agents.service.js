import api from './api'

export const agentsService = {
  async list(params = {}) {
    const response = await api.get('/agents', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/agents/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/agents', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/agents/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/agents/${id}`)
    return response.data
  },

  async getMetrics(id) {
    const response = await api.get(`/agents/${id}/metrics`)
    return response.data
  },

  // Knowledge
  async listKnowledge(agentId, params = {}) {
    const response = await api.get(`/knowledge/${agentId}`, { params })
    return response.data
  },

  async uploadKnowledge(agentId, file, onProgress) {
    const formData = new FormData()
    formData.append('file', file)

    const response = await api.post(`/knowledge/${agentId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          onProgress(percentCompleted)
        }
      },
    })
    return response.data
  },

  async addKnowledgeUrl(agentId, url, title) {
    const response = await api.post(`/knowledge/${agentId}/url`, { url, title })
    return response.data
  },

  async addKnowledgeYoutube(agentId, url) {
    const response = await api.post(`/knowledge/${agentId}/youtube`, { url })
    return response.data
  },

  async deleteKnowledge(agentId, sourceId) {
    const response = await api.delete(`/knowledge/${agentId}/sources/${sourceId}`)
    return response.data
  },
}
