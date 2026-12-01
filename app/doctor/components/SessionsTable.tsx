import { Badge, Button, Text } from '@chakra-ui/react';
import { FiEdit2 } from 'react-icons/fi';

import { DataTable, type Column } from '@/core/components/DataTable';
import { formatDate } from '@/core/utils/format';

import type { Session } from '../types';
import { SESSION_STATUS_META } from '../utils';

interface SessionsTableProps {
  data?: Session[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onEditNotes: (session: Session) => void;
}

export function SessionsTable({ data, isLoading, error, onRetry, onEditNotes }: SessionsTableProps) {
  const columns: Column<Session>[] = [
    { key: 'date', header: 'Date', render: (s) => formatDate(s.date) },
    { key: 'type', header: 'Type', render: (s) => <Text fontWeight="medium">{s.session_type}</Text> },
    {
      key: 'status',
      header: 'Urgency',
      render: (s) => {
        const meta = SESSION_STATUS_META[s.status] ?? { label: s.status, color: 'gray' };
        return <Badge colorPalette={meta.color}>{meta.label}</Badge>;
      },
    },
    { key: 'medicine', header: 'Medicine', render: (s) => s.medicine || '—' },
    { key: 'next', header: 'Next visit', render: (s) => (s.next_session ? formatDate(s.next_session) : '—') },
    {
      key: 'notes',
      header: 'Notes',
      render: (s) => (
        <Text lineClamp={2} maxW="xs" color={s.notes ? undefined : 'fg.subtle'}>
          {s.notes || '—'}
        </Text>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (s) => (
        <Button size="xs" variant="outline" onClick={() => onEditNotes(s)}>
          <FiEdit2 /> Notes
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(s) => s.id}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No sessions yet"
      emptyDescription="Create the first clinical session for this patient."
    />
  );
}
