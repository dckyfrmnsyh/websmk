import { useCallback, useEffect, useState } from 'react';
import { api, AUTH_EVENT, getToken, notifyAuthChanged, setToken, TOKEN_KEY } from '../lib/api';

export interface UserPermissions {
  [resource: string]: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
}

export interface AuthUser {
  id: string;
  email: string;
  full_name?: string;
  role?: string;
  role_id?: string;
}

export interface AuthSession {
  access_token: string;
  user: AuthUser;
}

interface MeResponse {
  user: AuthUser;
  permissions: UserPermissions;
}

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<UserPermissions>({});
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setSession(null);
      setRole(null);
      setPermissions({});
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await api.get<MeResponse>('/api/auth/me');
      setSession({ access_token: token, user: data.user });
      setRole(data.user.role ?? null);
      setPermissions(data.permissions || {});
    } catch {
      // Token tidak valid / kedaluwarsa / server tidak dapat dihubungi
      setSession(null);
      setRole(null);
      setPermissions({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();

    const handleAuthEvent = () => {
      loadSession();
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === TOKEN_KEY) loadSession();
    };

    window.addEventListener(AUTH_EVENT, handleAuthEvent);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(AUTH_EVENT, handleAuthEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, [loadSession]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const data = await api.post<{ token: string } & MeResponse>('/api/auth/login', { email, password });
    setToken(data.token);
    setSession({ access_token: data.token, user: data.user });
    setRole(data.user.role ?? null);
    setPermissions(data.permissions || {});
    setLoading(false);
    notifyAuthChanged();
    return data.user;
  }, []);

  const signOut = useCallback(async () => {
    setToken(null);
    setSession(null);
    setRole(null);
    setPermissions({});
    setLoading(false);
    notifyAuthChanged();
  }, []);

  return {
    session,
    user: session?.user ?? null,
    role,
    permissions,
    loading,
    signIn,
    signOut,
    refresh: loadSession,
  };
}
