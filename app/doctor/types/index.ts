import type { BloodType, PageParams } from '@/core/types';

export type { PatientMedical as DoctorPatient } from '@/core/types';

export const SESSION_STATUSES = ['low', 'md', 'hi'] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

/** dto.SessionResponse */
export interface Session {
  id: number;
  session_type: string;
  status: SessionStatus;
  notes: string;
  medicine: string;
  date: string;
  estimated_time_to_medicine: string;
  next_session: string | null;
  patient_id: number;
  doctor_id: number;
  created_at: string;
  updated_at: string;
}

/** dto.OnboardingRequest (Form_2) */
export interface OnboardingPayload {
  blood_type: BloodType;
  allergies: string;
  chronic_conditions: string;
}

/** dto.CreateSessionRequest */
export interface CreateSessionPayload {
  session_type: string;
  status: SessionStatus;
  notes?: string;
  medicine?: string;
  date: string;
  estimated_time_to_medicine?: string;
  next_session?: string | null;
}

/** dto.UpdateSessionNotesRequest */
export interface UpdateNotesPayload {
  notes: string;
}

/** dto.CreateAccessRequestDTO */
export interface RequestAccessPayload {
  reason?: string;
}

export type DoctorPatientsParams = PageParams;
export type SessionsParams = PageParams;
