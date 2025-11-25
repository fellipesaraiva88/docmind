import { create } from 'zustand'
import { agentsService } from '../services/agents.service'

export const useAgentStore = create((set, get) => ({
  agents: [],
  currentAgent: null,
  knowledge: [],
  isLoading: false,
  error: null,

  fetchAgents: async (params = {}) => {
    try {
      set({ isLoading: true })
      const data = await agentsService.list(params)
      set({ agents: data.data, isLoading: false })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  fetchAgent: async (id) => {
    try {
      set({ isLoading: true })
      const agent = await agentsService.getById(id)
      set({ currentAgent: agent, isLoading: false })
      return agent
    } catch (error) {
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  createAgent: async (data) => {
    try {
      const agent = await agentsService.create(data)
      set((state) => ({
        agents: [agent, ...state.agents],
      }))
      return agent
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  updateAgent: async (id, data) => {
    try {
      const agent = await agentsService.update(id, data)
      set((state) => ({
        agents: state.agents.map((a) => (a.id === id ? agent : a)),
        currentAgent: state.currentAgent?.id === id ? agent : state.currentAgent,
      }))
      return agent
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  deleteAgent: async (id) => {
    try {
      await agentsService.delete(id)
      set((state) => ({
        agents: state.agents.filter((a) => a.id !== id),
        currentAgent: state.currentAgent?.id === id ? null : state.currentAgent,
      }))
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  // Knowledge
  fetchKnowledge: async (agentId) => {
    try {
      const data = await agentsService.listKnowledge(agentId)
      set({ knowledge: data.data })
    } catch (error) {
      set({ error: error.message })
    }
  },

  uploadKnowledge: async (agentId, file, onProgress) => {
    try {
      const source = await agentsService.uploadKnowledge(agentId, file, onProgress)
      set((state) => ({
        knowledge: [source, ...state.knowledge],
      }))
      return source
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  addKnowledgeUrl: async (agentId, url, title) => {
    try {
      const source = await agentsService.addKnowledgeUrl(agentId, url, title)
      set((state) => ({
        knowledge: [source, ...state.knowledge],
      }))
      return source
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  deleteKnowledge: async (agentId, sourceId) => {
    try {
      await agentsService.deleteKnowledge(agentId, sourceId)
      set((state) => ({
        knowledge: state.knowledge.filter((k) => k.id !== sourceId),
      }))
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  clearError: () => set({ error: null }),
}))
