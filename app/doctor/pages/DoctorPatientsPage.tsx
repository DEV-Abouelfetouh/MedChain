import { Badge, Button, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { FaStethoscope } from 'react-icons/fa';
import { FiChevronRight, FiKey } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

import { DataTable, type Column } from '@/core/components/DataTable';
import { PageHeader } from '@/core/components/PageHeader';
import { PaginationBar } from '@/core/components/PaginationBar';
import { useAuth } from '@/core/hooks/useAuth';
import { usePagination } from '@/core/hooks/usePagination';
import { ROLES } from '@/core/types';
import { formatDate } from '@/core/utils/format';

import { RequestAccessDialog } from '../components/RequestAccessDialog';
import { useDoctorPatients } from '../hooks/useDoctor';
import { DOCTOR_PATHS } from '../routes';
import type { DoctorPatient } from '../types';

export function DoctorPatientsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { page, limit, setPage, setLimit } = usePagination();
  const [requestOpen, setRequestOpen] = useState(false);

  const query = useDoctorPatients({ page, limit });

  const columns: Column<DoctorPatient>[] = [
    { key: 'id', header: 'ID', width: '70px', render: (p) => `#${p.id}` },
    {
      key: 'name',
      header: 'Patient',
      render: (p) => (
        <>
          <Text fontWeight="medium">{p.name}</Text>
          <Text textStyle="xs" color="fg.muted">
            NID {p.national_id}
          </Text>
        </>
      ),
    },
    { key: 'birth', header: 'Birth date', render: (p) => formatDate(p.birth_date) },
    { key: 'phone', header: 'Phone', render: (p) => p.phone_1 },
    { key: 'blood', header: 'Blood', render: (p) => p.blood_type || '—' },
    {
      key: 'onboarding',
      header: 'Onboarding',
      render: (p) => (
        <Badge colorPalette={p.onboarding_completed ? 'green' : 'orange'}>
          {p.onboarding_completed ? 'Completed' : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'open',
      header: '',
      align: 'end',
      render: () => <FiChevronRight />,
    },
  ];

  return (
    <>
      <PageHeader
        icon={<FaStethoscope />}
        title="My patients"
        description="Patients assigned to you for onboarding and clinical sessions."
        actions={
          user?.role === ROLES.DOCTOR && (
            <Button variant="outline" onClick={() => setRequestOpen(true)}>
              <FiKey /> Request access
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={query.data?.items}
        rowKey={(p) => p.id}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        onRowClick={(p) => navigate(DOCTOR_PATHS.detail(p.id))}
        emptyTitle="No assigned patients"
        emptyDescription="Ask an admin doctor to assign a patient, or request access by patient ID."
      />
      <PaginationBar meta={query.data?.meta} onPageChange={setPage} onLimitChange={setLimit} />

      <RequestAccessDialog open={requestOpen} onClose={() => setRequestOpen(false)} />
    </>
  );
}
