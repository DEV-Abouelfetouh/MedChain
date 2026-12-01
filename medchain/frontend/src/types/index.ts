export type Role = "admin" | "doctor" | "receptionist";
export type Status = "active" | "inactive";

export interface User {
  id: number;
  name: string;
  national_id: string;
  email?: string;
  phone?: string;
  role: Role;
  status?: Status;
  specialization?: string;
  room?: string;
}

export interface PatientBasic {
  id: number;
  name: string;
  national_id: string;
  birth_date: string;
  age: number;
  gender: string;
  phone: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_relation: string;
  created_at: string;
}

export interface Patient extends PatientBasic {
  blood_type: string;
  allergies: string[];
  chronic_diseases: string[];
  notes: string;
  created_by: string;
  updated_at: string;
}

export interface MedicalLog {
  id: number;
  patient_id: number;
  author_doctor_id: number | null;
  log_type: string;
  title: string;
  description: string;
  visible_to_doctor: boolean;
  booking_id: number | null;
  created_at: string;
}

export interface LogAccessRequest {
  id: number;
  patient_id: number;
  doctor_id: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  reviewed_by_admin_id: number | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface Booking {
  id: number;
  patient_id: number;
  doctor_id: number;
  specialization: string;
  booking_time: string;
  status: "booked" | "waiting" | "in_session" | "completed" | "cancelled";
  arrived_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  patient_name?: string;
  patient_national_id?: string;
  doctor_name?: string;
  doctor_specialization?: string;
  doctor_room?: string;
}

export interface BookingWithPatient extends Booking {
  patient_name: string;
  patient_national_id: string;
  patient_age: number;
  patient_gender: string;
  patient_phone: string;
}

export interface Notification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  related_id: number | null;
  created_at: string;
}

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"] as const;
export const LOG_TYPES = ["Report", "X-Ray", "Lab Result", "Prescription", "Scan", "Surgery Note", "Other"] as const;
