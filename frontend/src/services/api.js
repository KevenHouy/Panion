import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-storage');
    if (token) {
      try {
        const parsed = JSON.parse(token);
        if (parsed.state?.token) {
          config.headers.Authorization = `Bearer ${parsed.state.token}`;
        }
      } catch (error) {
        console.error('Error parsing token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect if we're not already on the login page and it's a 401
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      // Unauthorized - clear auth and redirect to login
      try {
        localStorage.removeItem('auth-storage');
      } catch (e) {
        // Ignore localStorage errors
      }
      // Only redirect if we have a router context
      if (window.location.pathname.startsWith('/dashboard') || window.location.pathname.startsWith('/booking')) {
        window.location.href = '/login';
      }
    }
    // Don't break the app if backend is not available
    if (!error.response && error.code === 'ERR_NETWORK') {
      console.warn('Backend not available. Running in frontend-only mode.');
    }
    return Promise.reject(error);
  }
);

export default api;


