import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';


import { requestsApi } from '../api/requestsApi';
import type { RequestsParams } from '../types';
import { requestKeys } from '../utils';
import { notify } from '@/core/components/notify';

export function useAccessRequests(params: RequestsParams) {
  return useQuery({
    queryKey: requestKeys.list(params),
    queryFn: () => requestsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useDecideRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approve }: { id: number; approve: boolean }) =>
      requestsApi.decide(id, { approve: approve ? 'yes' : 'no' }),
    onSuccess: (req) => {
      qc.invalidateQueries({ queryKey: requestKeys.lists() });
      // Approval reassigns the patient -> refresh admin patient lists too.
      qc.invalidateQueries({ queryKey: ['admin', 'patients'] });
      notify.success(`Request ${req.status}`, req.patient_name ?? `Patient #${req.patient_id}`);
    },
    onError: (error) => notify.error(error, 'Could not update request'),
  });
}
