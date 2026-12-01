import axios, { AxiosError, type AxiosRequestConfig } from 'axios';

import type { ApiError, ApiResponse } from '@/core/types';
import { env } from '@/core/utils/env';
import { storage } from '@/core/utils/storage';

/** Single shared axios instance used by every feature fetcher. */
export const httpClient = axios.create({
  baseURL: env.apiUrl,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 15_000,
});

httpClient.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Listeners notified when the backend rejects the current token (401). */
type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function onUnauthorized(listener: UnauthorizedListener) {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function toApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    const body = error.response?.data as Partial<ApiResponse<unknown>> | undefined;
    return {
      status: error.response?.status ?? 0,
      message:
        body?.message ??
        (error.code === 'ERR_NETWORK' ? 'Cannot reach the server' : error.message),
      fields: body?.errors ?? null,
    };
  }
  return { status: 0, message: 'Unexpected error', fields: null };
}

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error);
    const isLoginCall = (error as AxiosError).config?.url?.includes('/auth/login');
    if (apiError.status === 401 && !isLoginCall) {
      storage.clear();
      unauthorizedListeners.forEach((listener) => listener());
    }
    return Promise.reject(apiError);
  },
);

/**
 * The single fetcher: performs the request and unwraps the backend envelope,
 * returning only `data`. Errors are normalized to `ApiError`.
 */
export async function fetcher<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await httpClient.request<ApiResponse<T>>(config);
  return response.data.data;
}

export const api = {
  get: <T>(url: string, params?: object) => fetcher<T>({ method: 'GET', url, params }),
  post: <T, B = unknown>(url: string, body?: B) => fetcher<T>({ method: 'POST', url, data: body }),
  put: <T, B = unknown>(url: string, body?: B) => fetcher<T>({ method: 'PUT', url, data: body }),
  patch: <T, B = unknown>(url: string, body?: B) =>
    fetcher<T>({ method: 'PATCH', url, data: body }),
  delete: <T>(url: string) => fetcher<T>({ method: 'DELETE', url }),
};
