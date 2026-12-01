import { Button, HStack } from "@chakra-ui/react";
import { useState } from "react";
import { FiPlus, FiUsers } from "react-icons/fi";

import { PageHeader } from "@/core/components/PageHeader";
import { PaginationBar } from "@/core/components/PaginationBar";
import { PatientForm1Dialog } from "@/core/components/PatientForm1Dialog";
import { SearchInput } from "@/core/components/form/SearchInput";
import { useDebounce } from "@/core/hooks/useDebounce";
import { usePagination } from "@/core/hooks/usePagination";

import { AdminPatientsTable } from "../components/AdminPatientsTable";
import { AssignDoctorDialog } from "../components/AssignDoctorDialog";
import { useAdminPatients, useCreateAdminPatient } from "../hooks/usePatients";
import type { AdminPatient } from "../types";

export function AdminPatientsPage() {
  const { page, limit, setPage, setLimit, reset } = usePagination();
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const [createOpen, setCreateOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState<AdminPatient | null>(null);

  const query = useAdminPatients({ page, limit, q: q || undefined });
  const create = useCreateAdminPatient();

  return (
    <>
      <PageHeader
        icon={<FiUsers />}
        title="All patients"
        description="Search every patient in the clinic and assign doctors."
        actions={
          <Button colorPalette="teal" onClick={() => setCreateOpen(true)}>
            <FiPlus /> New patient
          </Button>
        }
      />

      <HStack mb="4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            reset();
          }}
          placeholder="Search by name, national ID or phone"
        />
      </HStack>

      <AdminPatientsTable
        data={query.data?.items}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        onAssign={setAssignTarget}
      />
      <PaginationBar
        meta={query.data?.meta}
        onPageChange={setPage}
        onLimitChange={setLimit}
      />

      <PatientForm1Dialog
        open={createOpen}
        onClose={() => {
          create.reset();
          setCreateOpen(false);
        }}
        onSubmit={create.mutateAsync}
        isSubmitting={create.isPending}
        serverError={create.error}
      />
      <AssignDoctorDialog
        patient={assignTarget}
        onClose={() => setAssignTarget(null)}
      />
    </>
  );
}
