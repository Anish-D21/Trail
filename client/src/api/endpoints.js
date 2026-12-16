import { apiClient } from './apiClient';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout', {}),
  me: () => apiClient.get('/auth/me'),
};

export const roadmapsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.category) query.set('category', params.category);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return apiClient.get(`/roadmaps${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => apiClient.get(`/roadmaps/${id}`),
  create: (payload) => apiClient.post('/roadmaps', payload),
  update: (id, payload) => apiClient.put(`/roadmaps/${id}`, payload),
  remove: (id) => apiClient.delete(`/roadmaps/${id}`),
};

export const checkpointsApi = {
  create: (roadmapId, payload) =>
    apiClient.post(`/roadmaps/${roadmapId}/checkpoints`, payload),
  update: (id, payload) => apiClient.put(`/checkpoints/${id}`, payload),
  toggle: (id) => apiClient.patch(`/checkpoints/${id}/toggle`, {}),
  reorder: (roadmapId, orderedIds) =>
    apiClient.put(`/roadmaps/${roadmapId}/checkpoints/reorder`, { orderedIds }),
  remove: (id) => apiClient.delete(`/checkpoints/${id}`),
};

export const analyticsApi = {
  summary: () => apiClient.get('/analytics/summary'),
};

export const healthApi = {
  check: () => apiClient.get('/health'),
};
