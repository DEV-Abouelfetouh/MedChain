import { api } from '@/core/api/client';
import type { Paginated } from '@/core/types';

import type { AccessRequest } from '@/app/requests/types';

import type {
  CreateSessionPayload,
  DoctorPatient,
  DoctorPatientsParams,
  OnboardingPayload,
  RequestAccessPayload,
  Session,
  SessionsParams,
  UpdateNotesPayload,
} from '../types';

export const doctorApi = {
  /** GET /doctor/patients */
  listPatients: (params: DoctorPatientsParams) =>
    api.get<Paginated<DoctorPatient>>('/doctor/patients', params),

  /** GET /doctor/patients/:id */
  getPatient: (id: number) => api.get<DoctorPatient>(`/doctor/patients/${id}`),

  /** PUT /doctor/patients/:id/onboarding (Form_2) */
  completeOnboarding: (id: number, payload: OnboardingPayload) =>
    api.put<DoctorPatient>(`/doctor/patients/${id}/onboarding`, payload),

  /** GET /doctor/patients/:id/sessions */
  listSessions: (id: number, params: SessionsParams) =>
    api.get<Paginated<Session>>(`/doctor/patients/${id}/sessions`, params),

  /** POST /doctor/patients/:id/sessions */
  createSession: (id: number, payload: CreateSessionPayload) =>
    api.post<Session>(`/doctor/patients/${id}/sessions`, payload),

  /** PATCH /doctor/sessions/:id/notes */
  updateNotes: (sessionId: number, payload: UpdateNotesPayload) =>
    api.patch<Session>(`/doctor/sessions/${sessionId}/notes`, payload),

  /** POST /doctor/patients/:id/request-access (doctor role only) */
  requestAccess: (id: number, payload: RequestAccessPayload) =>
    api.post<AccessRequest>(`/doctor/patients/${id}/request-access`, payload),
};
