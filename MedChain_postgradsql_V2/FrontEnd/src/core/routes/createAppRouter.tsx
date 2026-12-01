import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AppLayout } from '@/core/components/layout/AppLayout';
import { DashboardPage } from '@/core/pages/DashboardPage';
import { ForbiddenPage } from '@/core/pages/ForbiddenPage';
import { NotFoundPage } from '@/core/pages/NotFoundPage';
import type { FeatureModule, NavItem } from '@/core/types';

import { GuestRoute, ProtectedRoute, RoleGuard } from './guards';
import { CORE_PATHS } from './paths';

/** Builds the browser router from the registered feature modules. */
export function createAppRouter(modules: FeatureModule[]) {
  const nav: NavItem[] = modules
    .flatMap((m) => m.nav ?? [])
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100));

  const publicRoutes = modules.flatMap((m) => m.publicRoutes ?? []);
  const privateRoutes = modules.flatMap((m) => m.routes ?? []);

  return createBrowserRouter([
    {
      element: <GuestRoute />,
      children: publicRoutes.map((r) => ({ path: r.path, element: r.element })),
    },
    {
      element: <ProtectedRoute />,
      children: [
        {
          element: <AppLayout nav={nav} />,
          children: [
            { index: true, element: <DashboardPage nav={nav} /> },
            ...privateRoutes.map((r) => ({
              path: r.path,
              element: <RoleGuard roles={r.roles}>{r.element}</RoleGuard>,
            })),
            { path: CORE_PATHS.FORBIDDEN, element: <ForbiddenPage /> },
            { path: '*', element: <NotFoundPage /> },
          ],
        },
      ],
    },
    { path: '*', element: <Navigate to={CORE_PATHS.HOME} replace /> },
  ]);
}
