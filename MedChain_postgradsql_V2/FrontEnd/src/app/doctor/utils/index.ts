import { isDate, lengthBetween, type FieldErrors } from '@/core/utils/validation';

import type { DoctorPatientsParams, SessionsParams, SessionStatus } from '../types';

export const doctorKeys = {
  all: ['doctor'] as const,
  patients: () => [...doctorKeys.all, 'patients'] as const,
  patientList: (params: DoctorPatientsParams) => [...doctorKeys.patients(), 'list', params] as const,
  patient: (id: number) => [...doctorKeys.patients(), 'detail', id] as const,
  sessions: (patientId: number) => [...doctorKeys.all, 'sessions', patientId] as const,
  sessionList: (patientId: number, params: SessionsParams) =>
    [...doctorKeys.sessions(patientId), params] as const,
};

export const SESSION_STATUS_META: Record<SessionStatus, { label: string; color: string }> = {
  low: { label: 'Low', color: 'green' },
  md: { label: 'Medium', color: 'orange' },
  hi: { label: 'High', color: 'red' },
};

export interface SessionFormValues extends Record<string, string> {
  session_type: string;
  status: string;
  notes: string;
  medicine: string;
  date: string;
  estimated_time_to_medicine: string;
  next_session: string;
}

export function validateSession(v: SessionFormValues): FieldErrors<SessionFormValues> {
  const e: FieldErrors<SessionFormValues> = {};
  if (!lengthBetween(v.session_type, 2, 100)) e.session_type = 'Session type must be 2–100 characters';
  if (!['low', 'md', 'hi'].includes(v.status)) e.status = 'Choose an urgency';
  if (!isDate(v.date)) e.date = 'Date is required';
  if (v.next_session && !isDate(v.next_session)) e.next_session = 'Invalid date';
  if (v.notes.length > 5000) e.notes = 'Max 5000 characters';
  if (v.medicine.length > 2000) e.medicine = 'Max 2000 characters';
  if (v.estimated_time_to_medicine.length > 100) e.estimated_time_to_medicine = 'Max 100 characters';
  return e;
}

export const today = () => new Date().toISOString().slice(0, 10);
