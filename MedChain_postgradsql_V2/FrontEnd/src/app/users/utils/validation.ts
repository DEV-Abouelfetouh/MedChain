import { lengthBetween, EMAIL_RE, type FieldErrors } from '@/core/utils/validation';

import type { CreateDoctorPayload, CreateReceptionistPayload } from '../types';

export function validateReceptionist(v: CreateReceptionistPayload): FieldErrors<CreateReceptionistPayload> {
  const e: FieldErrors<CreateReceptionistPayload> = {};
  if (!lengthBetween(v.name, 2, 120)) e.name = 'Name must be 2–120 characters';
  if (!EMAIL_RE.test(v.email) || v.email.length > 190) e.email = 'Enter a valid email';
  if (v.password.length < 8 || v.password.length > 72) e.password = 'Password must be 8–72 characters';
  return e;
}

export function validateDoctor(v: CreateDoctorPayload): FieldErrors<CreateDoctorPayload> {
  const e: FieldErrors<CreateDoctorPayload> = validateReceptionist(v);
  if (!lengthBetween(v.specialty, 2, 120)) e.specialty = 'Specialty must be 2–120 characters';
  return e;
}
