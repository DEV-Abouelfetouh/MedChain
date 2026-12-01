import { FiUsers } from "react-icons/fi";

import { ROLES, type FeatureModule } from "@/core/types";

import { StaffPage } from "../pages/StaffPage";

export const USERS_PATHS = {
  STAFF: "/admin/staff",
} as const;

export const usersModule: FeatureModule = {
  name: "users",
  routes: [
    {
      path: USERS_PATHS.STAFF,
      element: <StaffPage />,
      roles: [ROLES.ADMIN_DOCTOR],
    },
  ],
  nav: [
    {
      label: "Staff",
      path: USERS_PATHS.STAFF,
      icon: FiUsers,
      roles: [ROLES.ADMIN_DOCTOR],
      order: 1,
    },
  ],
};
