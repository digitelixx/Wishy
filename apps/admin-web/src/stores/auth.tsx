import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { AdminUser } from '@greeting-platform/types';
import { apiRequest, getAuthToken, setAuthToken } from '../services/api';

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  seedLocalAdmin: () => Promise<{ seeded: boolean; email?: string; message?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    apiRequest<AdminUser>('/api/admin/auth/me')
      .then((res) => setAdmin(res.data))
      .catch(() => {
        setAuthToken(null);
        setAdmin(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{
      token: string;
      admin: AdminUser;
    }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.data.token);
    setAdmin(res.data.admin);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    } finally {
      setAuthToken(null);
      setAdmin(null);
    }
  }, []);

  const seedLocalAdmin = useCallback(async () => {
    const res = await apiRequest<{
      seeded: boolean;
      email?: string;
      message?: string;
    }>('/api/admin/auth/seed-local-admin', {
      method: 'POST',
    });
    return res.data;
  }, []);

  return (
    <AuthContext.Provider
      value={{ admin, loading, login, logout, seedLocalAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
