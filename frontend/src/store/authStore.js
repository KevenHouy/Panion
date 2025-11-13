import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

// Safe localStorage wrapper
const safeStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch (e) {
      console.warn('localStorage.getItem failed:', e);
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch (e) {
      console.warn('localStorage.setItem failed:', e);
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch (e) {
      console.warn('localStorage.removeItem failed:', e);
    }
  },
};

// Initialize auth store with error handling
const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      login: async (email, password) => {
        try {
          const response = await api.post('/auth/login', { email, password });
          const { token, user } = response.data;
          
          set({ user, token, isAuthenticated: true });
          if (api.defaults?.headers) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          }
          
          return { success: true };
        } catch (error) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Login failed' 
          };
        }
      },
      
      register: async (userData) => {
        try {
          const response = await api.post('/auth/register', userData);
          const { token, user } = response.data;
          
          set({ user, token, isAuthenticated: true });
          if (api.defaults?.headers) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          }
          
          return { success: true };
        } catch (error) {
          console.error('Registration error:', error);
          
          // Handle validation errors
          if (error.response?.data?.errors) {
            const errors = error.response.data.errors;
            const errorMessage = errors.map(e => `${e.param}: ${e.msg}`).join(', ');
            return { 
              success: false, 
              message: errorMessage || 'Validation failed'
            };
          }
          
          // Handle other errors (500, network errors, etc.)
          const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Registration failed';
          const errorHint = error.response?.data?.hint;
          const errorCode = error.response?.data?.code;
          
          console.error('Registration error details:', {
            message: errorMessage,
            hint: errorHint,
            code: errorCode,
            status: error.response?.status,
            data: error.response?.data
          });
          
          // Build a detailed error message
          let detailedMessage = errorMessage;
          if (errorHint) {
            detailedMessage += ` (${errorHint})`;
          }
          if (errorCode) {
            detailedMessage += ` [Code: ${errorCode}]`;
          }
          
          return { 
            success: false, 
            message: detailedMessage || 'Registration failed. Please check your connection and try again.'
          };
        }
      },
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        if (api.defaults?.headers) {
          delete api.defaults.headers.common['Authorization'];
        }
        safeStorage.removeItem('auth-storage');
      },
      
      setUser: (user) => set({ user }),
    }),
    {
      name: 'auth-storage',
      storage: safeStorage,
    }
  )
);

export default useAuthStore;
