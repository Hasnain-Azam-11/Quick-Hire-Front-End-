import axios from 'axios';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  notifyAuthFailure,
  setTokens,
} from './token';
import { USE_MOCK_API } from './config';
import { mockAdapter } from './mockServer';

// In development this is "/backend" (proxied to Django by Vite, see vite.config.js),
// or override via VITE_API_URL / VITE_API_BASE_URL (e.g. "http://127.0.0.1:8000").
export const baseURL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '/backend'
).replace(/\/+$/, '');

const REFRESH_PATH = '/Client/token/refresh/';
const NON_REFRESHABLE_PATHS = ['/Client/login/', '/Client/registration/', REFRESH_PATH];

const client = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  // When USE_MOCK_API is true (see src/api/config.js), requests stay inside the browser
  // via mockServer.js so the frontend runs completely independent of the Django backend.
  ...(USE_MOCK_API ? { adapter: mockAdapter } : {}),
});

// Send `Authorization: Bearer <access>` on every request when an access token is stored.
client.interceptors.request.use((config) => {
  const access = getAccessToken();
  if (access) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

function processQueue(error, newAccessToken = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(newAccessToken);
    }
  });
  failedQueue = [];
}

function isNonRefreshableUrl(url = '') {
  return NON_REFRESHABLE_PATHS.some((path) => url.includes(path));
}

function redirectToLogin() {
  clearAuthSession();
  notifyAuthFailure();
  if (typeof window !== 'undefined') {
    const { pathname } = window.location;
    if (pathname !== '/login' && pathname !== '/sign-in') {
      window.location.replace('/login');
    }
  }
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest._skipAuthRefresh ||
      isNonRefreshableUrl(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((newAccess) => {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return client(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refresh = getRefreshToken();
    if (!refresh) {
      isRefreshing = false;
      processQueue(error, null);
      redirectToLogin();
      return Promise.reject(error);
    }

    try {
      const { data } = await axios.post(
        `${baseURL}${REFRESH_PATH}`,
        { refresh },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        }
      );

      const newAccess = data?.access;
      const newRefresh = data?.refresh ?? refresh;

      if (!newAccess) {
        throw new Error('Refresh response did not include an access token.');
      }

      // Refresh tokens rotate on the backend; always store both the new access and refresh tokens.
      setTokens({ access: newAccess, refresh: newRefresh });
      processQueue(null, newAccess);

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return client(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      redirectToLogin();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default client;
