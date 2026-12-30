import axios from 'axios';

const resolveBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return '/api';

  let clean = envUrl.trim().replace(/\/+$/, '');
  if (!clean.endsWith('/api')) {
    clean = `${clean}/api`;
  }
  return clean;
};

const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor: Attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// Response interceptor: Handle 401 with automatic refresh & standardized responses
apiClient.interceptors.response.use(
  (response) => {
    const payload = response.data; // Extracts { success, statusCode, message, data }
    if (payload && typeof payload === 'object') {
      // Dual-compatibility bridge:
      // Supports both unpacked format (res.data) and Axios-style nested format (res.data.data / res.data.success)
      if (payload.data !== undefined && typeof payload.data === 'object' && payload.data !== null) {
        if (!('data' in payload.data)) {
          try {
            Object.defineProperty(payload.data, 'data', {
              get: () => payload.data,
              configurable: true,
              enumerable: false,
            });
          } catch (_) {}
        }
        if (!('success' in payload.data)) {
          try {
            Object.defineProperty(payload.data, 'success', {
              get: () => payload.success,
              configurable: true,
              enumerable: false,
            });
          } catch (_) {}
        }
      }
    }
    return payload;
  },
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${apiClient.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = res.data?.data?.accessToken;
        if (!newToken) {
          throw new Error('Failed to refresh access token');
        }

        localStorage.setItem('token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login?sessionExpired=true';
        }
        return Promise.reject(refreshError.response?.data || refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      return Promise.reject(error.response.data || { message: 'An error occurred' });
    }
    return Promise.reject({ message: 'Network error or server unreachable' });
  }
);

export default apiClient;
