import { Badge, Switch, Text } from '@chakra-ui/react';

import { DataTable, type Column } from '@/core/components/DataTable';
import { ROLES } from '@/core/types';
import { formatDateTime, roleLabel } from '@/core/utils/format';

import { useUpdateUserStatus } from '../hooks/useUsers';
import type { StaffUser } from '../types';

interface RecentStaffTableProps {
  data?: StaffUser[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}

export function RecentStaffTable({ data, isLoading, error, onRetry }: RecentStaffTableProps) {
  const update = useUpdateUserStatus();
  const busyId = update.isPending ? update.variables?.id : undefined;

  const columns: Column<StaffUser>[] = [
    { key: 'id', header: 'ID', width: '70px', render: (u) => `#${u.id}` },
    {
      key: 'name',
      header: 'Name',
      render: (u) => (
        <>
          <Text fontWeight="medium">{u.name || "- - -"}</Text>
          <Text textStyle="xs" color="fg.muted">
            {u.email || "- - -"}
          </Text>
        </>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <Badge colorPalette={u.role === ROLES.RECEPTIONIST ? 'purple' : 'blue'}>
          {roleLabel(u.role)}
        </Badge>
      ),
    },
    { key: 'specialty', header: 'Specialty', render: (u) => u.specialty || ' - - -' },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <Switch.Root
          size="sm"
          colorPalette="teal"
          checked={u.is_active}
          disabled={busyId === u.id}
          onCheckedChange={(e) => update.mutate({ id: u.id, is_active: e.checked })}
        >
          <Switch.HiddenInput />
          <Switch.Control />
          <Switch.Label>
            <Text textStyle="xs">{u.is_active ? 'Active' : 'Inactive'}</Text>
          </Switch.Label>
        </Switch.Root>
      ),
    },
    { key: 'updated', header: 'Updated', render: (u) => formatDateTime(u.updated_at) },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(u) => u.id}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No staff found"
      emptyDescription="Try adjusting your search or filters, or create a new doctor or receptionist."
    />
  );
}
