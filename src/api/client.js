import axios from 'axios';
import { storage } from '../utils/storage';
import { mockAdapter } from '../mocks/adapter';

export const AUTH_EXPIRED_EVENT = 'auth:expired';
export const API_ERROR_EVENT = 'api:error';

// Mocks are used when requested explicitly or when no API URL is configured.
const useMocks = import.meta.env.VITE_USE_MOCKS === 'true' || !import.meta.env.VITE_API_URL;

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  adapter: useMocks ? mockAdapter : undefined,
});

client.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLogin = error.config?.url?.includes('/auth/login');
    if (status === 401 && !isLogin) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    } else {
      const message = error.response?.data?.message ?? 'Не удалось связаться с сервером';
      window.dispatchEvent(new CustomEvent(API_ERROR_EVENT, { detail: message }));
    }
    return Promise.reject(error);
  },
);

export default client;
