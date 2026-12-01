import { Button } from '@chakra-ui/react';
import { useState } from 'react';
import { FiClipboard, FiUserPlus } from 'react-icons/fi';

import { PageHeader } from '@/core/components/PageHeader';
import { PaginationBar } from '@/core/components/PaginationBar';
import { PatientForm1Dialog } from '@/core/components/PatientForm1Dialog';
import { usePagination } from '@/core/hooks/usePagination';

import { MyPatientsTable } from '../components/MyPatientsTable';
import { useMyPatients, useRegisterPatient } from '../hooks/useReception';

export function MyPatientsPage() {
  const { page, limit, setPage, setLimit } = usePagination();
  const [open, setOpen] = useState(false);
  const query = useMyPatients({ page, limit });
  const register = useRegisterPatient();

  return (
    <>
      <PageHeader
        icon={<FiClipboard />}
        title="Reception"
        description="Register new patients (Form 1) and review the ones you created."
        actions={
          <Button colorPalette="teal" onClick={() => setOpen(true)}>
            <FiUserPlus /> Register patient
          </Button>
        }
      />
      <MyPatientsTable
        data={query.data?.items}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
      />
      <PaginationBar meta={query.data?.meta} onPageChange={setPage} onLimitChange={setLimit} />

      <PatientForm1Dialog
        open={open}
        onClose={() => {
          register.reset();
          setOpen(false);
        }}
        onSubmit={register.mutateAsync}
        isSubmitting={register.isPending}
        serverError={register.error}
      />
    </>
  );
}
