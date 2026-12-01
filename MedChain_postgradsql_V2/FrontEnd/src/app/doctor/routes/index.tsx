import { FaStethoscope } from "react-icons/fa";

import { ROLES, type FeatureModule } from "@/core/types";

import { DoctorPatientDetailPage } from "../pages/DoctorPatientDetailPage";
import { DoctorPatientsPage } from "../pages/DoctorPatientsPage";

export const DOCTOR_PATHS = {
  LIST: "/doctor/patients",
  DETAIL: "/doctor/patients/:id",

  detail: (id: number | string) => `/doctor/patients/${id}`,
} as const;

const ROLES_ALLOWED = [ROLES.DOCTOR, ROLES.ADMIN_DOCTOR];

export const doctorModule: FeatureModule = {
  name: "doctor",
  routes: [
    {
      path: DOCTOR_PATHS.LIST,
      element: <DoctorPatientsPage />,
      roles: ROLES_ALLOWED,
    },
    {
      path: DOCTOR_PATHS.DETAIL,
      element: <DoctorPatientDetailPage />,
      roles: ROLES_ALLOWED,
    },
  ],
  nav: [
    {
      label: "My patients",
      path: DOCTOR_PATHS.LIST,
      icon: FaStethoscope,
      roles: ROLES_ALLOWED,
      order: 3,
    },
  ],
};
