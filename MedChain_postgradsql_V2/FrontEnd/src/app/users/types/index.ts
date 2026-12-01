import type { PageParams, User } from '@/core/types';

/** dto.CreateDoctorRequest */
export interface CreateDoctorPayload {
  name: string;
  email: string;
  password: string;
  specialty: string;
}

/** dto.CreateReceptionistRequest */
export interface CreateReceptionistPayload {
  name: string;
  email: string;
  password: string;
}

/** dto.UpdateUserStatusRequest */
export interface UpdateUserStatusPayload {
  is_active: boolean;
}

/** @deprecated Use UpdateUserStatusPayload */
export type UpdateDoctorStatusPayload = UpdateUserStatusPayload;

export interface FilterParams extends PageParams {
  role?: string;
  is_active?: boolean;
  q?: string;
}

export type StaffUser = User;
