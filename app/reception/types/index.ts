import type { PageParams } from '@/core/types';

export type { CreatePatientPayload, PatientBasic as ReceptionPatient } from '@/core/types';

/** Query params for GET /patients/mine. */
export type MyPatientsParams = PageParams;
