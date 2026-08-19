import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Sightings APIs
export const sightingsAPI = {
  getAll: (params) => api.get('/sightings', { params }),
  getById: (id) => api.get(`/sightings/${id}`),
  create: (formData) => api.post('/sightings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  confirm: (id) => api.post(`/sightings/${id}/confirm`),
  verify: (id, status) => api.put(`/sightings/${id}/verify`, { verificationStatus: status }),
};

// Users APIs
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getWatchLocations: () => api.get('/users/locations'),
  addWatchLocation: (data) => api.post('/users/locations', data),
  updateWatchLocation: (id, data) => api.put(`/users/locations/${id}`, data),
  deleteWatchLocation: (id) => api.delete(`/users/locations/${id}`),
};

// Notifications APIs
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;

