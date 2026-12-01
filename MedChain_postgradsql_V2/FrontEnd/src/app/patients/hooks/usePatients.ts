import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';


import { patientsApi } from '../api/patientsApi';
import type { AdminPatientsParams } from '../types';
import { patientKeys } from '../utils/queryKeys';
import { notify } from '@/core/components/notify';

export function useAdminPatients(params: AdminPatientsParams) {
  return useQuery({
    queryKey: patientKeys.list(params),
    queryFn: () => patientsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateAdminPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: patientsApi.create,
    onSuccess: (patient) => {
      qc.invalidateQueries({ queryKey: patientKeys.lists() });
      notify.success('Patient registered', patient.name);
    },
    onError: (error) => notify.error(error, 'Could not register patient'),
  });
}

export function useAssignDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ patientId, doctorId }: { patientId: number; doctorId: number }) =>
      patientsApi.assignDoctor(patientId, { doctor_id: doctorId }),
    onSuccess: (patient) => {
      qc.invalidateQueries({ queryKey: patientKeys.lists() });
      notify.success('Doctor assigned', `${patient.name} → doctor #${patient.current_doctor_id}`);
    },
    onError: (error) => notify.error(error, 'Could not assign doctor'),
  });
}
