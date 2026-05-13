import { API_URL } from '@constants/env';
import axios, { AxiosError } from 'axios';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem('accessToken');
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let pendingRequests: ((token: string) => void)[] = [];

const isPublicEndpoint = (method?: string, url?: string) => {
  const normalizedMethod = String(method || 'GET').toUpperCase();
  if (normalizedMethod !== 'GET') return false;
  const path = String(url || '');
  return (
    path.includes('/news/') ||
    path.includes('/news') ||
    path.includes('/slider-banner/') ||
    path.includes('/slider-banner') ||
    path.includes('/content-introduct/') ||
    path.includes('/content-introduct')
  );
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError & { config: any }) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      // Public endpoints pháº£i hoáº¡t Ä‘á»™ng cáº£ khi chÆ°a Ä‘Äƒng nháº­p
      if (isPublicEndpoint(original?.method, original?.url)) {
        return Promise.reject(error);
      }

      // KhÃ´ng cÃ³ token thÃ¬ khÃ´ng Ã©p redirect á»Ÿ cÃ¡c trang public
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      if (!accessToken && !refreshToken) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          pendingRequests.push((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(axiosInstance(original));
          });
        });
      }
      original._retry = true;
      isRefreshing = true;
      try {
        if (!refreshToken) {
          // KhÃ´ng cÃ³ refresh token: chá»‰ redirect náº¿u Ä‘ang á»Ÿ khu vá»±c admin
          localStorage.clear();
          if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/auth/login';
          }
          return Promise.reject(new Error('No refresh token available'));
        }

        const response = await axios.post(
          `${API_URL}/access/refresh`,
          { refreshToken },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );

        if (response.status === 200 && response.data?.data?.tokens) {
          const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens;

          // Save new tokens
          localStorage.setItem('accessToken', accessToken);
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
          }

          // Retry pending requests
          pendingRequests.forEach((cb) => cb(accessToken));
          pendingRequests = [];

          original.headers.Authorization = `Bearer ${accessToken}`;
          return axiosInstance(original);
        }
      } catch (error) {
        // Refresh fail: chá»‰ redirect náº¿u Ä‘ang á»Ÿ khu vá»±c admin
        localStorage.clear();
        if (window.location.pathname.startsWith('/admin')) {
          window.location.href = '/auth/login';
        }
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;

