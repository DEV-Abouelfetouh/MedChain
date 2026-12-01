export const ROLES = {
  ADMIN_DOCTOR: 'admin_doctor',
  DOCTOR: 'doctor',
  RECEPTIONIST: 'receptionist',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Safe staff user fields (dto.UserResponse). */
export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  specialty?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
