import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';


import { receptionApi } from '../api/receptionApi';
import type { MyPatientsParams } from '../types';
import { receptionKeys } from '../utils/queryKeys';
import { notify } from '@/core/components/notify';

export function useMyPatients(params: MyPatientsParams) {
  return useQuery({
    queryKey: receptionKeys.mine(params),
    queryFn: () => receptionApi.listMine(params),
    placeholderData: keepPreviousData,
  });
}

export function useRegisterPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: receptionApi.register,
    onSuccess: (patient) => {
      qc.invalidateQueries({ queryKey: receptionKeys.all });
      qc.invalidateQueries({ queryKey: ['admin', 'patients'] });
      notify.success('Patient registered', patient.name);
    },
    onError: (error) => notify.error(error, 'Could not register patient'),
  });
}
