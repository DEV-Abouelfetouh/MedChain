import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { onUnauthorized } from '@/core/api/client';
import { queryClient } from '@/core/api/queryClient';
import type { Role, User } from '@/core/types';
import { storage, type StoredSession } from '@/core/utils/storage';

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  signIn: (session: StoredSession) => void;
  signOut: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => storage.getSession());

  const signIn = useCallback((next: StoredSession) => {
    storage.setSession(next);
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    storage.clear();
    queryClient.clear();
    setSession(null);
  }, []);

  // Backend rejected the token -> drop the session.
  useEffect(() => onUnauthorized(signOut), [signOut]);

  // Auto sign-out when the access token expires.
  useEffect(() => {
    if (!session) return;
    const ms = new Date(session.expiresAt).getTime() - Date.now();
    const timer = window.setTimeout(signOut, Math.max(ms, 0));
    return () => window.clearTimeout(timer);
  }, [session, signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: !!session,
      signIn,
      signOut,
      hasRole: (...roles) => !!session && roles.includes(session.user.role),
    }),
    [session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
