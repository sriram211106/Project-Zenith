import axios from 'axios';

const API_BASE_URL = 'https://project-zenith.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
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

export const authAPI = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
  deleteAccount: () => api.delete('/auth/delete-account'),
};

export const taskAPI = {
  getAll: () => api.get('/tasks'),
  create: (data: any) => api.post('/tasks', data),
  update: (id: string, data: any) => api.put(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

export const goalAPI = {
  getAll: () => api.get('/goals'),
  create: (data: any) => api.post('/goals', data),
  update: (id: string, data: any) => api.put(`/goals/${id}`, data),
  delete: (id: string) => api.delete(`/goals/${id}`),
};

export const okrAPI = {
  getAll: () => api.get('/okrs'),
  create: (data: any) => api.post('/okrs', data),
  update: (id: string, data: any) => api.put(`/okrs/${id}`, data),
  delete: (id: string) => api.delete(`/okrs/${id}`),
};

export const analyticsAPI = {
  getStats: () => api.get('/analytics/stats'),
  getWeekly: () => api.get('/analytics/weekly'),
};

export default api;