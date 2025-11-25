import { create } from 'zustand';
import adminService from '../services/admin.service';

const useAdminStore = create((set, get) => ({
  statistics: null,
  users: [],
  tenants: [],
  logs: [],
  activities: [],
  loading: false,
  error: null,
  pagination: {
    users: { page: 1, limit: 10, total: 0, totalPages: 0 },
    tenants: { page: 1, limit: 10, total: 0, totalPages: 0 },
    logs: { page: 1, limit: 20, total: 0, totalPages: 0 },
  },

  fetchStatistics: async () => {
    set({ loading: true, error: null });
    try {
      const statistics = await adminService.getStatistics();
      set({ statistics, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao carregar estatísticas', loading: false });
    }
  },

  fetchUsers: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data = await adminService.getUsers(params);
      set({
        users: data.users,
        pagination: {
          ...get().pagination,
          users: {
            page: data.page,
            limit: data.limit,
            total: data.total,
            totalPages: data.totalPages,
          },
        },
        loading: false,
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao carregar usuários', loading: false });
    }
  },

  updateUser: async (userId, userData) => {
    set({ loading: true, error: null });
    try {
      await adminService.updateUser(userId, userData);
      await get().fetchUsers({ page: get().pagination.users.page });
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao atualizar usuário', loading: false });
      return false;
    }
  },

  deleteUser: async (userId) => {
    set({ loading: true, error: null });
    try {
      await adminService.deleteUser(userId);
      await get().fetchUsers({ page: get().pagination.users.page });
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao excluir usuário', loading: false });
      return false;
    }
  },

  fetchTenants: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data = await adminService.getTenants(params);
      set({
        tenants: data.tenants,
        pagination: {
          ...get().pagination,
          tenants: {
            page: data.page,
            limit: data.limit,
            total: data.total,
            totalPages: data.totalPages,
          },
        },
        loading: false,
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao carregar tenants', loading: false });
    }
  },

  updateTenant: async (tenantId, tenantData) => {
    set({ loading: true, error: null });
    try {
      await adminService.updateTenant(tenantId, tenantData);
      await get().fetchTenants({ page: get().pagination.tenants.page });
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao atualizar tenant', loading: false });
      return false;
    }
  },

  deleteTenant: async (tenantId) => {
    set({ loading: true, error: null });
    try {
      await adminService.deleteTenant(tenantId);
      await get().fetchTenants({ page: get().pagination.tenants.page });
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao excluir tenant', loading: false });
      return false;
    }
  },

  fetchLogs: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data = await adminService.getSystemLogs(params);
      set({
        logs: data.logs,
        pagination: {
          ...get().pagination,
          logs: {
            page: data.page,
            limit: data.limit,
            total: data.total,
            totalPages: data.totalPages,
          },
        },
        loading: false,
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao carregar logs', loading: false });
    }
  },

  fetchActivities: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data = await adminService.getActivities(params);
      set({ activities: data.activities, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Erro ao carregar atividades', loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAdminStore;
