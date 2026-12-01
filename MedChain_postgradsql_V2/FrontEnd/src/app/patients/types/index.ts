import type { PageParams } from '@/core/types';

export type { CreatePatientPayload, PatientMedical as AdminPatient } from '@/core/types';

/** Query params for GET /admin/patients. */
export interface AdminPatientsParams extends PageParams {
  q?: string;
}

/** dto.AssignDoctorRequest */
export interface AssignDoctorPayload {
  doctor_id: number;
}
