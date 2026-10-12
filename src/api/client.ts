import axios from 'axios';

const apiClient = axios.create({
baseURL: 'http://localhost:8001/api',
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

export default apiClient;