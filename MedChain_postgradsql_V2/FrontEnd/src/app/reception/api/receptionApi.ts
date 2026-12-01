import { api } from '@/core/api/client';
import type { Paginated } from '@/core/types';

import type { CreatePatientPayload, MyPatientsParams, ReceptionPatient } from '../types';

export const receptionApi = {
  /** POST /patients (Form_1) */
  register: (payload: CreatePatientPayload) => api.post<ReceptionPatient>('/patients', payload),

  /** GET /patients/mine?page&limit */
  listMine: (params: MyPatientsParams) => api.get<Paginated<ReceptionPatient>>('/patients/mine', params),
};
