import { NativeSelect } from '@chakra-ui/react';
import type { ChangeEvent } from 'react';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectInputProps {
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  width?: string;
}

export function SelectInput({ value, onChange, options, placeholder, size = 'md', width }: SelectInputProps) {
  return (
    <NativeSelect.Root size={size} width={width}>
      <NativeSelect.Field value={value} onChange={onChange} placeholder={placeholder}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}
