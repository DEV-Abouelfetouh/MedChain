import type { AdminPatientsParams } from '../types';

export const patientKeys = {
  all: ['admin', 'patients'] as const,
  lists: () => [...patientKeys.all, 'list'] as const,
  list: (params: AdminPatientsParams) => [...patientKeys.lists(), params] as const,
};
