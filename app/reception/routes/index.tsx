import { FiClipboard } from "react-icons/fi";

import { ROLES, type FeatureModule } from "@/core/types";

import { MyPatientsPage } from "../pages/MyPatientsPage";

export const RECEPTION_PATHS = {
  MINE: "/reception/patients",
} as const;

const ROLES_ALLOWED = [ROLES.RECEPTIONIST, ROLES.ADMIN_DOCTOR];

export const receptionModule: FeatureModule = {
  name: "reception",
  routes: [
    {
      path: RECEPTION_PATHS.MINE,
      element: <MyPatientsPage />,
      roles: ROLES_ALLOWED,
    },
  ],
  nav: [
    {
      label: "Reception",
      path: RECEPTION_PATHS.MINE,
      icon: FiClipboard,
      roles: ROLES_ALLOWED,
      order: 5,
    },
  ],
};
