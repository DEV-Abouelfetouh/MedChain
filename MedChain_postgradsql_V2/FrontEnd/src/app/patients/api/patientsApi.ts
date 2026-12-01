import { api } from '@/core/api/client';
import type { Paginated } from '@/core/types';

import type { AdminPatient, AdminPatientsParams, AssignDoctorPayload, CreatePatientPayload } from '../types';

export const patientsApi = {
  /** GET /admin/patients?page&limit&q */
  list: (params: AdminPatientsParams) => api.get<Paginated<AdminPatient>>('/admin/patients', params),

  /** POST /admin/patients */
  create: (payload: CreatePatientPayload) => api.post<AdminPatient>('/admin/patients', payload),

  /** POST /admin/patients/:id/assign */
  assignDoctor: (id: number, payload: AssignDoctorPayload) =>
    api.post<AdminPatient>(`/admin/patients/${id}/assign`, payload),
};
