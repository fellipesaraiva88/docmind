import { create } from 'zustand'
import { workspacesService } from '../services/workspaces.service'

export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  members: [],
  isLoading: false,
  error: null,

  fetchWorkspaces: async (params = {}) => {
    try {
      set({ isLoading: true })
      const data = await workspacesService.list(params)
      set({ workspaces: data.data, isLoading: false })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  fetchWorkspace: async (id) => {
    try {
      set({ isLoading: true })
      const workspace = await workspacesService.getById(id)
      set({ currentWorkspace: workspace, isLoading: false })
      return workspace
    } catch (error) {
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  createWorkspace: async (data) => {
    try {
      const workspace = await workspacesService.create(data)
      set((state) => ({
        workspaces: [workspace, ...state.workspaces],
      }))
      return workspace
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  updateWorkspace: async (id, data) => {
    try {
      const workspace = await workspacesService.update(id, data)
      set((state) => ({
        workspaces: state.workspaces.map((w) => (w.id === id ? workspace : w)),
        currentWorkspace:
          state.currentWorkspace?.id === id ? workspace : state.currentWorkspace,
      }))
      return workspace
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  deleteWorkspace: async (id) => {
    try {
      await workspacesService.delete(id)
      set((state) => ({
        workspaces: state.workspaces.filter((w) => w.id !== id),
        currentWorkspace:
          state.currentWorkspace?.id === id ? null : state.currentWorkspace,
      }))
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  // Members
  fetchMembers: async (workspaceId) => {
    try {
      const members = await workspacesService.listMembers(workspaceId)
      set({ members })
    } catch (error) {
      set({ error: error.message })
    }
  },

  inviteMember: async (workspaceId, email, role) => {
    try {
      return await workspacesService.createInvite(workspaceId, email, role)
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  removeMember: async (workspaceId, userId) => {
    try {
      await workspacesService.removeMember(workspaceId, userId)
      set((state) => ({
        members: state.members.filter((m) => m.id !== userId),
      }))
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  clearError: () => set({ error: null }),
}))
