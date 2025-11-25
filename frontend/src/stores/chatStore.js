import { create } from 'zustand'
import { chatService } from '../services/chat.service'

export const useChatStore = create((set, get) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,
  isSending: false,
  error: null,

  fetchConversations: async (params = {}) => {
    try {
      set({ isLoading: true })
      const data = await chatService.listConversations(params)
      set({ conversations: data.data, isLoading: false })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  fetchConversation: async (id) => {
    try {
      set({ isLoading: true })
      const data = await chatService.getConversation(id)
      set({
        currentConversation: data,
        messages: data.messages || [],
        isLoading: false,
      })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  createConversation: async (agentId) => {
    try {
      const conversation = await chatService.createConversation(agentId)
      set((state) => ({
        conversations: [conversation, ...state.conversations],
        currentConversation: conversation,
        messages: [],
      }))
      return conversation
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  sendMessage: async (content) => {
    const { currentConversation } = get()
    if (!currentConversation) return

    try {
      set({ isSending: true })

      // Optimistically add user message
      const tempUserMsg = {
        id: 'temp-' + Date.now(),
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      }
      set((state) => ({
        messages: [...state.messages, tempUserMsg],
      }))

      const response = await chatService.sendMessage(currentConversation.id, content)

      // Replace temp message and add assistant response
      set((state) => ({
        messages: [
          ...state.messages.filter((m) => m.id !== tempUserMsg.id),
          response.userMessage,
          response.assistantMessage,
        ],
        isSending: false,
      }))
    } catch (error) {
      set({ error: error.message, isSending: false })
      // Remove temp message on error
      set((state) => ({
        messages: state.messages.filter((m) => !m.id.startsWith('temp-')),
      }))
    }
  },

  regenerateMessage: async (messageId) => {
    const { currentConversation } = get()
    if (!currentConversation) return

    try {
      set({ isSending: true })
      const response = await chatService.regenerateMessage(
        currentConversation.id,
        messageId
      )

      // Update messages
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === messageId ? response.assistantMessage : m
        ),
        isSending: false,
      }))
    } catch (error) {
      set({ error: error.message, isSending: false })
    }
  },

  deleteConversation: async (id) => {
    try {
      await chatService.deleteConversation(id)
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
        currentConversation:
          state.currentConversation?.id === id ? null : state.currentConversation,
        messages: state.currentConversation?.id === id ? [] : state.messages,
      }))
    } catch (error) {
      set({ error: error.message })
    }
  },

  clearCurrentConversation: () => {
    set({ currentConversation: null, messages: [] })
  },

  clearError: () => set({ error: null }),
}))
