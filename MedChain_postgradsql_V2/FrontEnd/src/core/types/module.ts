import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

import type { Role } from './user';

/** Sidebar entry contributed by a feature module. */
export interface NavItem {
  label: string;
  path: string;
  icon: IconType;
  /** Roles allowed to see the link. Empty/undefined = every authenticated user. */
  roles?: Role[];
  /** Lower comes first. */
  order?: number;
}

/** Route contributed by a feature module. */
export interface FeatureRoute {
  path: string;
  element: ReactNode;
  /** Roles allowed to open the page. Undefined = every authenticated user. */
  roles?: Role[];
}

/**
 * A feature ("fetcher") in `src/app/<feature>` plugs into the app by exporting one of these
 * from its `routes/` folder.
 */
export interface FeatureModule {
  name: string;
  /** Rendered without the app shell and without auth (e.g. login). */
  publicRoutes?: FeatureRoute[];
  /** Rendered inside the authenticated app shell. */
  routes?: FeatureRoute[];
  nav?: NavItem[];
}
