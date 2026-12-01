import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/core/hooks/useAuth';
import type { Role } from '@/core/types';

import { CORE_PATHS } from './paths';

/** Redirects to login when there is no session. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={CORE_PATHS.LOGIN} replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/** Redirects already-signed-in users away from guest pages (login). */
export function GuestRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to={CORE_PATHS.HOME} replace /> : <Outlet />;
}

/** Renders children only for the given roles. */
export function RoleGuard({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { hasRole } = useAuth();
  if (roles?.length && !hasRole(...roles)) {
    return <Navigate to={CORE_PATHS.FORBIDDEN} replace />;
  }
  return <>{children}</>;
}
