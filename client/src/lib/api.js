import axios from 'axios';
import { tokenStore } from './tokens';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

// All app traffic goes through this instance. Responses use the API envelope
// { success, data } / { success: false, message, details? }.
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStore.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Bare client for the refresh call — it must never recurse through the
// interceptors above (a 401 on /auth/refresh means the session is dead).
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Single-flight refresh: concurrent 401s share one rotation so the server's
// reuse detection never sees the same refresh token presented twice.
let refreshPromise = null;

function refreshTokens() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post('/auth/refresh', { refreshToken: tokenStore.getRefresh() })
      .then((res) => {
        const { accessToken, refreshToken } = res.data.data;
        tokenStore.set({ accessToken, refreshToken });
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// 401s on these endpoints are real failures (bad credentials, dead session),
// not expired access tokens — never attempt a refresh for them.
const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/forgot-password', '/auth/reset-password'];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { response, config } = error;
    const url = config?.url || '';
    const isAuthCall = AUTH_PATHS.some((path) => url.startsWith(path));

    if (
      response?.status === 401 &&
      config &&
      !config._retry &&
      !isAuthCall &&
      tokenStore.getRefresh()
    ) {
      config._retry = true;
      try {
        const accessToken = await refreshTokens();
        config.headers.Authorization = `Bearer ${accessToken}`;
        return api(config);
      } catch {
        // Rotation failed (expired / revoked / reuse-detected): end the session.
        tokenStore.clear();
        window.dispatchEvent(new Event('auth:session-expired'));
      }
    }
    return Promise.reject(error);
  }
);

// Normalizes the API error envelope for UI consumption.
export function getApiError(error) {
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status ?? 0,
      message: error.response?.data?.message || error.message || 'Network error',
      details: error.response?.data?.details,
    };
  }
  return { status: 0, message: 'Unexpected error', details: undefined };
}