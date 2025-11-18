import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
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

// Interceptor para manejar errores de autenticación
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

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Triage endpoints
export const triageAPI = {
  startSession: (data) => api.post('/triage/start', data),
  continueSession: (data) => api.post('/triage/continue', data),
  getSession: (sessionId) => api.get(`/triage/session/${sessionId}`),
  getSessions: (params) => api.get('/triage/sessions', { params }),
};

// Stats endpoints
export const statsAPI = {
  getDashboard: () => api.get('/stats/dashboard'),
  getPeriod: (params) => api.get('/stats/period', { params }),
};

export default api;
