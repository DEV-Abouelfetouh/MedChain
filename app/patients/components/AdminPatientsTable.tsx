import { Badge, Button, Text } from "@chakra-ui/react";
import { FiUserCheck } from "react-icons/fi";

import { DataTable, type Column } from "@/core/components/DataTable";
import { formatDate } from "@/core/utils/format";

import type { AdminPatient } from "../types";

interface AdminPatientsTableProps {
  data?: AdminPatient[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onAssign: (patient: AdminPatient) => void;
}

export function AdminPatientsTable({
  data,
  isLoading,
  error,
  onRetry,
  onAssign,
}: AdminPatientsTableProps) {
  const columns: Column<AdminPatient>[] = [
    { key: "id", header: "ID", width: "70px", render: (p) => `#${p.id}` },
    {
      key: "name",
      header: "Patient",
      render: (p) => (
        <>
          <Text fontWeight="medium">{p.name}</Text>
          <Text textStyle="xs" color="fg.muted">
            NID {p.national_id}
          </Text>
        </>
      ),
    },
    {
      key: "birth",
      header: "Birth date",
      render: (p) => formatDate(p.birth_date),
    },
    { key: "phone", header: "Phone", render: (p) => p.phone_1 },
    { key: "blood", header: "Blood", render: (p) => p.blood_type || "—" },
    {
      key: "onboarding",
      header: "Onboarding",
      render: (p) => (
        <Badge colorPalette={p.onboarding_completed ? "green" : "orange"}>
          {p.onboarding_completed ? "Completed" : "Pending"}
        </Badge>
      ),
    },
    {
      key: "doctor",
      header: "Doctor",
      render: (p) =>
        p.current_doctor_id ? (
          <Badge colorPalette="blue">#{p.current_doctor_id}</Badge>
        ) : (
          <Badge>Unassigned</Badge>
        ),
    },
    {
      key: "actions",
      header: "",
      align: "end",
      render: (p) => (
        <Button size="xs" variant="outline" onClick={() => onAssign(p)}>
          <FiUserCheck /> Assign
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(p) => p.id}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No patients found"
    />
  );
}
