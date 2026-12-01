import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { Paginated } from '@/core/types';

import { usersApi } from '../api/usersApi';
import type { FilterParams, StaffUser } from '../types';
import { staffKeys } from '../utils/queryKeys';

function normalizePaginated(
  res: Paginated<StaffUser> | StaffUser[],
  page = 1,
  limit = 10,
): Paginated<StaffUser> {
  if (!Array.isArray(res)) return res;
  const total = res.length;
  const start = (page - 1) * limit;
  return {
    items: res.slice(start, start + limit),
    meta: {
      page,
      limit,
      total,
      total_pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export function useGetStaffUsers(filter: FilterParams) {
  return useQuery({
    queryKey: staffKeys.list(filter),
    queryFn: async () => {
      const res = await usersApi.getStaffUsers(filter);
      return normalizePaginated(res, filter.page ?? 1, filter.limit ?? 10);
    },
    placeholderData: keepPreviousData,
  });
}

export function useGetDoctors(filter: Omit<FilterParams, 'role'> = {}, enabled = true) {
  return useQuery({
    queryKey: staffKeys.doctors(filter),
    queryFn: async () => {
      const res = await usersApi.getDoctors(filter);
      return normalizePaginated(res, filter.page ?? 1, filter.limit ?? 100);
    },
    enabled,
    placeholderData: keepPreviousData,
  });
}
