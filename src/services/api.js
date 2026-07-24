import axios from 'axios';
import { useAuthStore } from '../features/auth/authStore';

// Define base URL for Backend API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Crucial to send secure HttpOnly refresh token cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach memory-stored accessToken to outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Attach CSRF Token from document.cookie
    const match = document.cookie.match(new RegExp('(^| )csrf_token=([^;]*)'));
    const csrfToken = match ? decodeURIComponent(match[2]) : null;
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
    
    // Attach unique Request ID correlation tracing header
    const requestId = `req-${Math.random().toString(36).substring(2, 11)}`;
    config.headers['X-Request-ID'] = requestId;

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch 401 Unauthenticated and trigger sliding session token rotation
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Reject immediately if the request failed and it wasn't a 401, or if it's already a retry
    if (!error.response || error.response.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Prevent token refresh loop if refreshing itself fails
    if (originalRequest.url === '/api/v1/auth/refresh' || originalRequest.url === '/api/v1/auth/login') {
      useAuthStore.getState().logout();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Queue requests until refresh completes
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      logger.info('Access token expired. Triggering automatic session rotation...');
      
      // Attach CSRF Token from document.cookie
      const refreshMatch = document.cookie.match(new RegExp('(^| )csrf_token=([^;]*)'));
      const refreshCsrfToken = refreshMatch ? decodeURIComponent(refreshMatch[2]) : null;
      const refreshHeaders = {};
      if (refreshCsrfToken) {
        refreshHeaders['X-CSRF-Token'] = refreshCsrfToken;
      }

      // Call token rotation endpoint
      const response = await axios.post(
        `${API_URL}/api/v1/auth/refresh`,
        {},
        { 
          withCredentials: true,
          headers: refreshHeaders
        }
      );

      const { access_token } = response.data;
      
      // Update memory store
      useAuthStore.getState().setAccessToken(access_token);

      processQueue(null, access_token);
      isRefreshing = false;

      // Retry original request
      originalRequest.headers.Authorization = `Bearer ${access_token}`;
      return api(originalRequest);

    } catch (refreshError) {
      logger.error('Automatic token rotation failed. Clearing session state.');
      processQueue(refreshError, null);
      isRefreshing = false;
      
      // Reset user state to unauthenticated
      useAuthStore.getState().logout();
      return Promise.reject(refreshError);
    }
  }
);

// Helper debug logger
const logger = {
  info: (msg) => console.log(`[API Info]: ${msg}`),
  error: (msg) => console.error(`[API Error]: ${msg}`),
};
