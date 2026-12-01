import type { MyPatientsParams } from '../types';

export const receptionKeys = {
  all: ['reception', 'patients'] as const,
  mine: (params: MyPatientsParams) => [...receptionKeys.all, 'mine', params] as const,
};
