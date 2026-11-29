// Token persistence for the body-transport JWT pair (see the API's rotation
// design: access 15m, refresh 7d, hash-only server storage). localStorage is
// the accepted XSS trade-off of the JSON-only SPA/API contract.
const ACCESS_KEY = 'saasdir.accessToken';
const REFRESH_KEY = 'saasdir.refreshToken';

export const tokenStore = {
  getAccess() {
    return localStorage.getItem(ACCESS_KEY);
  },
  getRefresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};