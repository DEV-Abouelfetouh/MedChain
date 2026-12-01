import { api } from '@/core/api/client';
import type { Paginated } from '@/core/types';
import { compact } from '@/core/utils/format';

import type {
  CreateDoctorPayload,
  CreateReceptionistPayload,
  FilterParams,
  StaffUser,
  UpdateUserStatusPayload,
} from '../types';

export const usersApi = {
  /** POST /admin/doctors */
  createDoctor: (payload: CreateDoctorPayload) => api.post<StaffUser>('/admin/doctors', payload),

  /** POST /admin/receptionists */
  createReceptionist: (payload: CreateReceptionistPayload) =>
    api.post<StaffUser>('/admin/receptionists', payload),

  /** PATCH /admin/users/:id/status */
  updateUserStatus: (id: number, payload: UpdateUserStatusPayload) =>
    api.patch<StaffUser>(`/admin/users/${id}/status`, payload),

  /** GET /admin/staff */
  getStaffUsers: (filter: FilterParams) =>
    api.get<Paginated<StaffUser> | StaffUser[]>('/admin/staff', compact(filter)),

  /** GET /admin/doctors */
  getDoctors: (filter: Omit<FilterParams, 'role'> = {}) =>
    api.get<Paginated<StaffUser> | StaffUser[]>('/admin/doctors', compact(filter)),
};
