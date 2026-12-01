import { Box, Table } from '@chakra-ui/react';
import type { ReactNode } from 'react';

import { EmptyState, ErrorState, LoadingState } from './States';

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  width?: string;
  align?: 'start' | 'center' | 'end';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data?: T[];
  rowKey: (row: T) => string | number;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: ReactNode;
  onRowClick?: (row: T) => void;
}

/** Generic table with built-in loading / error / empty states. */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  onRowClick,
}: DataTableProps<T>) {
  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  if (!data?.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  return (
    <Box borderWidth="1px" borderRadius="lg" overflow="hidden" bg="bg">
      <Table.ScrollArea>
        <Table.Root size="sm" interactive={!!onRowClick} striped>
          <Table.Header>
            <Table.Row bg="bg.muted">
              {columns.map((col) => (
                <Table.ColumnHeader key={col.key} width={col.width} textAlign={col.align}>
                  {col.header}
                </Table.ColumnHeader>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data.map((row) => (
              <Table.Row
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                cursor={onRowClick ? 'pointer' : undefined}
              >
                {columns.map((col) => (
                  <Table.Cell key={col.key} textAlign={col.align}>
                    {col.render(row)}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Table.ScrollArea>
    </Box>
  );
}
