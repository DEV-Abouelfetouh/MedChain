import { Button, HStack, SimpleGrid } from '@chakra-ui/react';
import { FiRotateCcw } from 'react-icons/fi';

import { SearchInput } from '@/core/components';
import BaseSelect from '@/core/components/form/BaseSelect';
import { SectionCard } from '@/core/components/SectionCard';

import { RolesOptions, StatusOptions } from '../utils/enum';

interface DoctorStatusFormProps {
  search: string;
  role: string;
  status: string;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onReset: () => void;
}

export function DoctorStatusForm({
  search,
  role,
  status,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onReset,
}: DoctorStatusFormProps) {
  const hasFilters = search.trim() !== '' || role !== 'all' || status !== 'all';

  return (
    <SectionCard
      title="Filter staff"
      actions={
        hasFilters && (
          <Button size="xs" variant="ghost" onClick={onReset}>
            <FiRotateCcw /> Reset
          </Button>
        )
      }
    >
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="4" alignItems="end">
        <SearchInput
          value={search}
          placeholder="Search by name, email or ID"
          onChange={onSearchChange}
        />
        <BaseSelect
          options={RolesOptions}
          label="Role"
          placeholder="Select role"
          value={[role]}
          onValueChange={(e) => onRoleChange(e.value[0] ?? 'all')}
        />
        <HStack align="end" w="full">
          <BaseSelect
            options={StatusOptions}
            label="Status"
            placeholder="Select status"
            value={[status]}
            onValueChange={(e) => onStatusChange(e.value[0] ?? 'all')}
          />
        </HStack>
      </SimpleGrid>
    </SectionCard>
  );
}
