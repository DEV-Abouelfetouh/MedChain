import { FiKey } from "react-icons/fi";

import { ROLES, type FeatureModule } from "@/core/types";

import { AccessRequestsPage } from "../pages/AccessRequestsPage";

export const REQUESTS_PATHS = {
  LIST: "/admin/requests",
} as const;

export const requestsModule: FeatureModule = {
  name: "requests",
  routes: [
    {
      path: REQUESTS_PATHS.LIST,
      element: <AccessRequestsPage />,
      roles: [ROLES.ADMIN_DOCTOR],
    },
  ],
  nav: [
    {
      label: "Access requests",
      path: REQUESTS_PATHS.LIST,
      icon: FiKey,
      roles: [ROLES.ADMIN_DOCTOR],
      order: 4,
    },
  ],
};
