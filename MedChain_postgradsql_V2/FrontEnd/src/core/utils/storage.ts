import type { User } from '@/core/types';

const TOKEN_KEY = 'medchain.token';
const USER_KEY = 'medchain.user';
const EXPIRES_KEY = 'medchain.expires_at';

export interface StoredSession {
  token: string;
  user: User;
  expiresAt: string;
}

export const storage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getSession(): StoredSession | null {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    const expiresAt = localStorage.getItem(EXPIRES_KEY);
    if (!token || !rawUser || !expiresAt) return null;
    if (new Date(expiresAt).getTime() <= Date.now()) {
      storage.clear();
      return null;
    }
    try {
      return { token, user: JSON.parse(rawUser) as User, expiresAt };
    } catch {
      storage.clear();
      return null;
    }
  },

  setSession({ token, user, expiresAt }: StoredSession) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(EXPIRES_KEY, expiresAt);
  },

  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EXPIRES_KEY);
  },
};
