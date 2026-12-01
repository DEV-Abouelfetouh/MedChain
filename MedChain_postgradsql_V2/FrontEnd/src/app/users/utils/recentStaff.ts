import type { StaffUser } from '../types';

/**
 * The backend has no "list staff" endpoint, so staff created / updated from this browser
 * are remembered locally to make status management convenient.
 */
const KEY = 'medchain.staff.recent';

export const staffKeys = {
  all: ['users'] as const,
  recent: () => [...staffKeys.all, 'recent'] as const,
};

export function readRecentStaff(): StaffUser[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as StaffUser[];
  } catch {
    return [];
  }
}

export function upsertRecentStaff(user: StaffUser): StaffUser[] {
  const list = readRecentStaff().filter((u) => u.id !== user.id);
  const next = [user, ...list].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function removeRecentStaff(id: number): StaffUser[] {
  const next = readRecentStaff().filter((u) => u.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
