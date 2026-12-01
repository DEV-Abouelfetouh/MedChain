import { Badge, Button, HStack, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { FaUserMd } from 'react-icons/fa';
import { FiUserPlus, FiUsers } from 'react-icons/fi';

import { PageHeader } from '@/core/components/PageHeader';
import { PaginationBar } from '@/core/components/PaginationBar';
import { SectionCard } from '@/core/components/SectionCard';
import { useDebounce } from '@/core/hooks/useDebounce';
import { usePagination } from '@/core/hooks/usePagination';

import { CreateStaffDialog } from '../components/CreateStaffDialog';
import { DoctorStatusForm } from '../components/DoctorStatusForm';
import { RecentStaffTable } from '../components/RecentStaffTable';
import { useGetStaffUsers } from '../hooks/usersQuery';

export function StaffPage() {
  const [dialog, setDialog] = useState<'doctor' | 'receptionist' | null>(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');

  const debouncedSearch = useDebounce(search.trim());
  const { page, limit, setPage, setLimit, reset: resetPage } = usePagination();

  const query = useGetStaffUsers({
    page,
    limit,
    q: debouncedSearch || undefined,
    role: role === 'all' ? undefined : role,
    is_active: status === 'all' ? undefined : status === 'true',
  });

  const handleResetFilters = () => {
    setSearch('');
    setRole('all');
    setStatus('all');
    resetPage();
  };

  return (
    <>
      <PageHeader
        icon={<FiUsers />}
        title="Staff"
        description="View hospital staff, filter by role or status, and manage doctor availability."
        actions={
          <>
            <Button variant="outline" onClick={() => setDialog('receptionist')}>
              <FiUserPlus /> Receptionist
            </Button>
            <Button colorPalette="teal" onClick={() => setDialog('doctor')}>
              <FaUserMd /> Doctor
            </Button>
          </>
        }
      />

      <Stack gap="6">
        <DoctorStatusForm
          search={search}
          role={role}
          status={status}
          onSearchChange={(v) => {
            setSearch(v);
            resetPage();
          }}
          onRoleChange={(v) => {
            setRole(v);
            resetPage();
          }}
          onStatusChange={(v) => {
            setStatus(v);
            resetPage();
          }}
          onReset={handleResetFilters}
        />

        <SectionCard
          title={
            <HStack gap="2">
              <span>Hospital staff</span>
              {query.data?.meta && (
                <Badge colorPalette="teal" variant="subtle">
                  {query.data.meta.total}
                </Badge>
              )}
            </HStack>
          }
        >
          <RecentStaffTable
            data={query.data?.items}
            isLoading={query.isLoading}
            error={query.error}
            onRetry={() => query.refetch()}
          />
          <PaginationBar meta={query.data?.meta} onPageChange={setPage} onLimitChange={setLimit} />
        </SectionCard>
      </Stack>

{/* create (dr / rece) */}
      <CreateStaffDialog
        kind={dialog ?? 'doctor'}
        open={dialog !== null}
        onClose={() => setDialog(null)}
      />
    </>
  );
}
