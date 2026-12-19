import axios from 'axios';
import { API_CONFIG } from '@/utils/constants';

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const raw = sessionStorage.getItem('medisure_auth_session');
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { token?: string };
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    } catch {
      // Ignore malformed session payload
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  },
);

export const delay = (ms = 420) => new Promise((resolve) => setTimeout(resolve, ms));
