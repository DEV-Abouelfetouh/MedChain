import type { FilterParams } from '../types';

export const staffKeys = {
  all: ['users'] as const,
  recent: () => [...staffKeys.all, 'recent'] as const,
  lists: () => [...staffKeys.all, 'list'] as const,
  list: (filter: FilterParams) => [...staffKeys.lists(), filter] as const,
  doctors: (filter?: Omit<FilterParams, 'role'>) =>
    [...staffKeys.all, 'doctors', filter ?? {}] as const,
};
