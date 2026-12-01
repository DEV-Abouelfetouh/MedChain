import { FiDatabase } from "react-icons/fi";

import { ROLES, type FeatureModule } from "@/core/types";

import { AdminPatientsPage } from "../pages/AdminPatientsPage";

export const PATIENTS_PATHS = {
  LIST: "/admin/patients",
} as const;

export const patientsModule: FeatureModule = {
  name: "patients",
  routes: [
    {
      path: PATIENTS_PATHS.LIST,
      element: <AdminPatientsPage />,
      roles: [ROLES.ADMIN_DOCTOR],
    },
  ],
  nav: [
    {
      label: "All patients",
      path: PATIENTS_PATHS.LIST,
      icon: FiDatabase,
      roles: [ROLES.ADMIN_DOCTOR],
      order: 2,
    },
  ],
};
