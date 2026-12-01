/** Standard envelope returned by every backend endpoint (dto.Response). */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: Record<string, string> | null;
}

/** Pagination metadata (utils.PageMeta). */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

/** Paginated payload (dto.PaginatedData[T]). */
export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

/** Common list query params understood by the backend. */
export interface PageParams {
  page?: number;
  limit?: number;
}

/** Normalized error thrown by the API client. */
export interface ApiError {
  status: number;
  message: string;
  fields: Record<string, string> | null;
}
