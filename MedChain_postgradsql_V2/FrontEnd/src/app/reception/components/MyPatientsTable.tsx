import { Text } from '@chakra-ui/react';

import { DataTable, type Column } from '@/core/components/DataTable';
import { formatDate, formatDateTime } from '@/core/utils/format';

import type { ReceptionPatient } from '../types';

interface MyPatientsTableProps {
  data?: ReceptionPatient[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}

export function MyPatientsTable({ data, isLoading, error, onRetry }: MyPatientsTableProps) {
  const columns: Column<ReceptionPatient>[] = [
    { key: 'id', header: 'ID', width: '70px', render: (p) => `#${p.id}` },
    { key: 'name', header: 'Name', render: (p) => <Text fontWeight="medium">{p.name}</Text> },
    { key: 'nid', header: 'National ID', render: (p) => p.national_id },
    { key: 'birth', header: 'Birth date', render: (p) => formatDate(p.birth_date) },
    { key: 'phone1', header: 'Phone 1', render: (p) => p.phone_1 },
    { key: 'phone2', header: 'Phone 2', render: (p) => p.phone_2 || '—' },
    { key: 'created', header: 'Registered', render: (p) => formatDateTime(p.created_at) },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(p) => p.id}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No patients registered yet"
      emptyDescription="Patients you register will appear here."
    />
  );
}
