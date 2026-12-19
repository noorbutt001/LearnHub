
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000
});

// Attach authentication token automatically.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('learnhub_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Let Axios set the correct multipart boundary for FormData.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else if (
      config.data &&
      typeof config.data === 'object' &&
      !config.headers['Content-Type']
    ) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired authentication.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('learnhub_token');
      localStorage.removeItem('learnhub_user');

      if (
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/register'
      ) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Try again.';
  }

  if (error.message === 'Network Error') {
    return 'Cannot connect to LearnHub. Check that the backend is running.';
  }

  return error.message || 'Something went wrong. Please try again.';
}

export default api;
