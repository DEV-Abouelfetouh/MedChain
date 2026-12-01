/**
 * Patient shapes are shared across several features (admin, reception, doctor),
 * so they live in the core layer.
 */

/** Form_1 demographic fields only (dto.PatientBasicResponse). */
export interface PatientBasic {
  id: number;
  name: string;
  national_id: string;
  birth_date: string;
  phone_1: string;
  phone_2?: string;
  created_by_id: number;
  created_at: string;
  updated_at: string;
}

/** Form_1 + Form_2 fields (dto.PatientMedicalResponse). */
export interface PatientMedical extends PatientBasic {
  blood_type?: BloodType;
  allergies?: string;
  chronic_conditions?: string;
  onboarding_completed: boolean;
  current_doctor_id: number | null;
}

/** Form_1 payload (dto.CreatePatientRequest). */
export interface CreatePatientPayload {
  name: string;
  national_id: string;
  birth_date: string;
  phone_1: string;
  phone_2?: string;
}

export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];
