import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const dashboardAPI = {
  getSummary: (params) => api.get('/dashboard/summary', { params }),
  getDistrictPerformance: (params) => api.get('/dashboard/district-performance', { params }),
  getMonthlyTrend: (params) => api.get('/dashboard/monthly-trend', { params }),
  getFundUtilization: (params) => api.get('/dashboard/fund-utilization', { params }),
  getMetrics: (params) => api.get('/dashboard/metrics', { params }),
};

export const adminAPI = {
  addScheme: (data) => api.post('/admin/scheme', data),
  updateScheme: (id, data) => api.put(`/admin/scheme/${id}`, data),
  deleteScheme: (id) => api.delete(`/admin/scheme/${id}`),
  addMetric: (data) => api.post('/admin/metrics', data),
  updateMetric: (id, data) => api.put(`/admin/metrics/${id}`, data),
  deleteMetric: (id) => api.delete(`/admin/metrics/${id}`),
  getSchemes: (params) => api.get('/admin/schemes', { params }),
  getMetrics: (params) => api.get('/admin/metrics', { params }),
};

export const filterAPI = {
  getStates: () => api.get('/filters/states'),
  getDistricts: (state) => api.get('/filters/districts', { params: { state } }),
  getSchemes: () => api.get('/filters/schemes'),
};

export const reportAPI = {
  generate: (body) => api.post('/reports', body, { responseType: 'blob' }),
  recent: () => api.get('/reports/recent'),
};

export default api;
