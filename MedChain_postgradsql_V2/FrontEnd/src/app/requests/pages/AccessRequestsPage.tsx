import { HStack } from '@chakra-ui/react';
import { useState } from 'react';
import { FiKey } from 'react-icons/fi';

import { PageHeader } from '@/core/components/PageHeader';
import { PaginationBar } from '@/core/components/PaginationBar';
import { SelectInput } from '@/core/components/SelectInput';
import { usePagination } from '@/core/hooks/usePagination';

import { RequestsTable } from '../components/RequestsTable';
import { useAccessRequests } from '../hooks/useRequests';
import { REQUEST_STATUSES, type RequestStatus } from '../types';

const STATUS_OPTIONS = [
  { label: 'All statuses', value: '' },
  ...REQUEST_STATUSES.map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: s })),
];

export function AccessRequestsPage() {
  const { page, limit, setPage, setLimit, reset } = usePagination();
  const [status, setStatus] = useState<RequestStatus | ''>('pending');
  const query = useAccessRequests({ page, limit, status: status || undefined });

  return (
    <>
      <PageHeader
        icon={<FiKey />}
        title="Access requests"
        description="Doctors asking for access to patients they are not assigned to."
      />
      <HStack mb="4">
        <SelectInput
          width="200px"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as RequestStatus | '');
            reset();
          }}
          options={STATUS_OPTIONS}
        />
      </HStack>
      <RequestsTable
        data={query.data?.items}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
      />
      <PaginationBar meta={query.data?.meta} onPageChange={setPage} onLimitChange={setLimit} />
    </>
  );
}
