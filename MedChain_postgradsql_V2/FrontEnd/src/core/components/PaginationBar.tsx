import { ButtonGroup, HStack, IconButton, Text } from '@chakra-ui/react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

import type { PageMeta } from '@/core/types';

import { SelectInput } from './SelectInput';

interface PaginationBarProps {
  meta?: PageMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

const LIMIT_OPTIONS = [10, 20, 50, 100].map((n) => ({ label: `${n} / page`, value: String(n) }));

export function PaginationBar({ meta, onPageChange, onLimitChange }: PaginationBarProps) {
  if (!meta) return null;
  const { page, total_pages: totalPages, total, limit } = meta;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <HStack justify="space-between" pt="4" flexWrap="wrap" gap="3">
      <Text textStyle="sm" color="fg.muted">
        Showing {from}–{to} of {total}
      </Text>
      <HStack gap="3">
        {onLimitChange && (
          <SelectInput
            size="sm"
            width="130px"
            value={String(limit)}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            options={LIMIT_OPTIONS}
          />
        )}
        <ButtonGroup size="sm" variant="outline" attached>
          <IconButton
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <FiChevronLeft />
          </IconButton>
          <IconButton aria-label="Current page" variant="subtle" pointerEvents="none" minW="16">
            {page} / {Math.max(totalPages, 1)}
          </IconButton>
          <IconButton
            aria-label="Next page"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <FiChevronRight />
          </IconButton>
        </ButtonGroup>
      </HStack>
    </HStack>
  );
}
