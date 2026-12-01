import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorApi } from '../api/doctorApi';
import { doctorKeys } from '../utils';
import { notify } from '@/core/components/notify';
import type {
  CreateSessionPayload,
  DoctorPatientsParams,
  OnboardingPayload,
  RequestAccessPayload,
  SessionsParams,
} from '../types';

export function useDoctorPatients(params: DoctorPatientsParams) {
  return useQuery({
    queryKey: doctorKeys.patientList(params),
    queryFn: () => doctorApi.listPatients(params),
    placeholderData: keepPreviousData,
  });
}

export function useDoctorPatient(id: number) {
  return useQuery({
    queryKey: doctorKeys.patient(id),
    queryFn: () => doctorApi.getPatient(id),
    enabled: id > 0,
  });
}

export function usePatientSessions(patientId: number, params: SessionsParams, enabled = true) {
  return useQuery({
    queryKey: doctorKeys.sessionList(patientId, params),
    queryFn: () => doctorApi.listSessions(patientId, params),
    placeholderData: keepPreviousData,
    enabled: enabled && patientId > 0,
  });
}

export function useCompleteOnboarding(patientId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: OnboardingPayload) => doctorApi.completeOnboarding(patientId, payload),
    onSuccess: (patient) => {
      qc.setQueryData(doctorKeys.patient(patientId), patient);
      qc.invalidateQueries({ queryKey: doctorKeys.patients() });
      notify.success('Onboarding saved', 'Medical profile (Form 2) completed');
    },
    onError: (error) => notify.error(error, 'Could not save onboarding'),
  });
}

export function useCreateSession(patientId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSessionPayload) => doctorApi.createSession(patientId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: doctorKeys.sessions(patientId) });
      notify.success('Session created');
    },
    onError: (error) => notify.error(error, 'Could not create session'),
  });
}

export function useUpdateSessionNotes(patientId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, notes }: { sessionId: number; notes: string }) =>
      doctorApi.updateNotes(sessionId, { notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: doctorKeys.sessions(patientId) });
      notify.success('Notes updated');
    },
    onError: (error) => notify.error(error, 'Could not update notes'),
  });
}

export function useRequestAccess() {
  return useMutation({
    mutationFn: ({ patientId, ...payload }: RequestAccessPayload & { patientId: number }) =>
      doctorApi.requestAccess(patientId, payload),
    onSuccess: (req) =>
      notify.success('Access requested', `Request #${req.id} is pending admin approval`),
    onError: (error) => notify.error(error, 'Could not request access'),
  });
}
