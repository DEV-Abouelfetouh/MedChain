import type { CreatePatientPayload } from '@/core/types';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_RE = /^\+?[0-9\s-]{7,20}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isDate = (v: string) => DATE_RE.test(v) && !Number.isNaN(new Date(v).getTime());
export const isPhone = (v: string) => PHONE_RE.test(v.trim());

export function lengthBetween(value: string, min: number, max: number) {
  const len = value.trim().length;
  return len >= min && len <= max;
}

/** Form_1 rules (dto.CreatePatientRequest). */
export function validatePatientForm1(values: CreatePatientPayload): FieldErrors<CreatePatientPayload> {
  const errors: FieldErrors<CreatePatientPayload> = {};
  if (!lengthBetween(values.name, 2, 120)) errors.name = 'Name must be 2–120 characters';
  if (!lengthBetween(values.national_id, 4, 50)) errors.national_id = 'National ID must be 4–50 characters';
  if (!isDate(values.birth_date)) errors.birth_date = 'Birth date is required (YYYY-MM-DD)';
  if (!isPhone(values.phone_1)) errors.phone_1 = 'Enter a valid phone number';
  if (values.phone_2 && !isPhone(values.phone_2)) errors.phone_2 = 'Enter a valid phone number';
  return errors;
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;
