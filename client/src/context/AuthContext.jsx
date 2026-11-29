import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { tokenStore } from '../lib/tokens';
import { queryClient } from '../lib/queryClient';

const AuthContext = createContext(null);

// status: 'loading' (bootstrapping) | 'authenticated' | 'unauthenticated'
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  // Restore a stored session on boot. If the access token is expired the
  // axios interceptor rotates the refresh token transparently before /auth/me
  // is retried, so a returning user stays signed in for up to 7 days.
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      if (!tokenStore.getAccess() && !tokenStore.getRefresh()) {
        setStatus('unauthenticated');
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (!cancelled) {
          setUser(res.data.data.user);
          setStatus('authenticated');
        }
      } catch {
        if (!cancelled) {
          tokenStore.clear();
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fired by the interceptor when refresh rotation fails (expired, revoked
  // or reuse-detected) — the session is over regardless of which page is open.
  useEffect(() => {
    const onSessionExpired = () => {
      setUser(null);
      setStatus('unauthenticated');
      queryClient.clear();
    };
    window.addEventListener('auth:session-expired', onSessionExpired);
    return () => window.removeEventListener('auth:session-expired', onSessionExpired);
  }, []);

  const applySession = useCallback((data) => {
    tokenStore.set(data);
    setUser(data.user);
    setStatus('authenticated');
  }, []);

  // Reflect a profile edit (PATCH /users/me) across the app without a
  // re-login — tokens are untouched, only the public user shape changes.
  const updateUser = useCallback((updated) => {
    setUser((current) => (current ? { ...current, ...updated } : updated));
  }, []);

  const login = useCallback(
    async (credentials) => {
      const res = await api.post('/auth/login', credentials);
      applySession(res.data.data);
      return res.data.data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await api.post('/auth/register', payload);
      applySession(res.data.data);
      return res.data.data.user;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefresh();
    // Clear locally first so the UI flips immediately; the logout endpoint
    // takes the refresh token in the body and needs no Authorization header.
    tokenStore.clear();
    setUser(null);
    setStatus('unauthenticated');
    queryClient.clear();
    if (refreshToken) {
      try {
        await api.post('/auth/logout', { refreshToken });
      } catch {
        // Server-side revoke is best-effort; logout always succeeds locally.
      }
    }
  }, []);

  const value = {
    user,
    status,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}