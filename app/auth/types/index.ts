import type { User } from '@/core/types';

/** dto.LoginRequest */
export interface LoginPayload {
  email: string;
  password: string;
}

/** dto.LoginResponse */
export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_at: string;
  user: User;
}
