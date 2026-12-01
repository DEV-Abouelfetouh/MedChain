import type { PageParams } from '@/core/types';

export const REQUEST_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

/** dto.AccessRequestResponse */
export interface AccessRequest {
  id: number;
  patient_id: number;
  patient_name?: string;
  doctor_id: number;
  doctor_name?: string;
  reason: string;
  status: RequestStatus;
  decided_by_id: number | null;
  decided_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Query params for GET /admin/requests. */
export interface RequestsParams extends PageParams {
  status?: RequestStatus;
}

/** dto.DecideAccessRequestDTO */
export interface DecideRequestPayload {
  approve: 'yes' | 'no';
}
