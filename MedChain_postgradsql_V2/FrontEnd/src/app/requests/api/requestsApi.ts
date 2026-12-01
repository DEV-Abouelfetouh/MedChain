import { api } from '@/core/api/client';
import type { Paginated } from '@/core/types';

import type { AccessRequest, DecideRequestPayload, RequestsParams } from '../types';

export const requestsApi = {
  /** GET /admin/requests?status&page&limit */
  list: (params: RequestsParams) => api.get<Paginated<AccessRequest>>('/admin/requests', params),

  /** PATCH /admin/requests/:id */
  decide: (id: number, payload: DecideRequestPayload) =>
    api.patch<AccessRequest>(`/admin/requests/${id}`, payload),
};
