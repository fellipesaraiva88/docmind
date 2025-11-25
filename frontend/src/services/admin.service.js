import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const adminService = {
  getStatistics: async () => {
    const response = await api.get('/admin/statistics');
    return response.data;
  },

  getUsers: async (params = {}) => {
    const { page = 1, limit = 10, search = '', role = '', status = '' } = params;
    const response = await api.get('/admin/users', {
      params: { page, limit, search, role, status },
    });
    return response.data;
  },

  getUser: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  getTenants: async (params = {}) => {
    const { page = 1, limit = 10, search = '', status = '' } = params;
    const response = await api.get('/admin/tenants', {
      params: { page, limit, search, status },
    });
    return response.data;
  },

  getTenant: async (tenantId) => {
    const response = await api.get(`/admin/tenants/${tenantId}`);
    return response.data;
  },

  updateTenant: async (tenantId, tenantData) => {
    const response = await api.put(`/admin/tenants/${tenantId}`, tenantData);
    return response.data;
  },

  deleteTenant: async (tenantId) => {
    const response = await api.delete(`/admin/tenants/${tenantId}`);
    return response.data;
  },

  getSystemLogs: async (params = {}) => {
    const { page = 1, limit = 20, level = '', action = '', userId = '', startDate = '', endDate = '' } = params;
    const response = await api.get('/admin/logs', {
      params: { page, limit, level, action, userId, startDate, endDate },
    });
    return response.data;
  },

  getActivities: async (params = {}) => {
    const { page = 1, limit = 10 } = params;
    const response = await api.get('/admin/activities', {
      params: { page, limit },
    });
    return response.data;
  },
};

export default adminService;
