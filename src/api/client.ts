import axios from 'axios';

// The backend address comes from the VITE_API_URL setting.
// If the setting is missing, it falls back to the local development address.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// If the server says the login token is expired or invalid, clear it and go to the login page.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url || '';
    const hadToken = !!localStorage.getItem('authToken');
    if (status === 401 && hadToken && !url.includes('/login/')) {
      localStorage.removeItem('authToken');
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;