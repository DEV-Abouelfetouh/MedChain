import { Button, HStack, Text } from '@chakra-ui/react';
import { FiCheck, FiX } from 'react-icons/fi';

import { DataTable, type Column } from '@/core/components/DataTable';
import { formatDateTime } from '@/core/utils/format';

import { useDecideRequest } from '../hooks/useRequests';
import type { AccessRequest } from '../types';
import { RequestStatusBadge } from './RequestStatusBadge';

interface RequestsTableProps {
  data?: AccessRequest[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}

export function RequestsTable({ data, isLoading, error, onRetry }: RequestsTableProps) {
  const decide = useDecideRequest();
  const busyId = decide.isPending ? decide.variables?.id : undefined;

  const columns: Column<AccessRequest>[] = [
    { key: 'id', header: 'ID', width: '70px', render: (r) => `#${r.id}` },
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => <Text fontWeight="medium">{r.patient_name || `#${r.patient_id}`}</Text>,
    },
    { key: 'doctor', header: 'Doctor', render: (r) => r.doctor_name || `#${r.doctor_id}` },
    {
      key: 'reason',
      header: 'Reason',
      render: (r) => (
        <Text lineClamp={2} maxW="xs" color={r.reason ? undefined : 'fg.subtle'}>
          {r.reason || 'No reason given'}
        </Text>
      ),
    },
    { key: 'status', header: 'Status', render: (r) => <RequestStatusBadge status={r.status} /> },
    { key: 'created', header: 'Requested', render: (r) => formatDateTime(r.created_at) },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (r) =>
        r.status === 'pending' ? (
          <HStack justify="end" gap="2">
            <Button
              size="xs"
              colorPalette="green"
              loading={busyId === r.id && decide.variables?.approve}
              disabled={busyId !== undefined}
              onClick={() => decide.mutate({ id: r.id, approve: true })}
            >
              <FiCheck /> Approve
            </Button>
            <Button
              size="xs"
              variant="outline"
              colorPalette="red"
              loading={busyId === r.id && !decide.variables?.approve}
              disabled={busyId !== undefined}
              onClick={() => decide.mutate({ id: r.id, approve: false })}
            >
              <FiX /> Reject
            </Button>
          </HStack>
        ) : (
          <Text textStyle="xs" color="fg.muted">
            {formatDateTime(r.decided_at)}
          </Text>
        ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(r) => r.id}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No access requests"
    />
  );
}
