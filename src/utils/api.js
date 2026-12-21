import { safeStorage } from './safeStorage';
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

// Attach token to every request if present
api.interceptors.request.use((config) => {
  const token = safeStorage.get('devfolio_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalize error messages
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.message ||
      err.message ||
      'Something went wrong';
    return Promise.reject(
      Object.assign(new Error(message), { status: err.response?.status, data: err.response?.data })
    );
  }
);

export default api;
