import type { RequestsParams, RequestStatus } from '../types';

export const requestKeys = {
  all: ['admin', 'requests'] as const,
  lists: () => [...requestKeys.all, 'list'] as const,
  list: (params: RequestsParams) => [...requestKeys.lists(), params] as const,
};

export const REQUEST_STATUS_COLORS: Record<RequestStatus, string> = {
  pending: 'orange',
  approved: 'green',
  rejected: 'red',
};
