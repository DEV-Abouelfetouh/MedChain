import { api } from '@/core/api/client';

import type { LoginPayload, LoginResponse } from '../types';

export const authApi = {
  /** POST /auth/login */
  login: (payload: LoginPayload) => api.post<LoginResponse, LoginPayload>('/auth/login', payload),
};
