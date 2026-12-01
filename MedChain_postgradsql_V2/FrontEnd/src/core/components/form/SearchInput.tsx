import { Input, InputGroup } from '@chakra-ui/react';
import { FiSearch } from 'react-icons/fi';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchInput({ value, onChange, placeholder = 'Search...' }: SearchInputProps) {
  return (
    <InputGroup startElement={<FiSearch />} maxW="sm">
      <Input
        bg="bg"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </InputGroup>
  );
}
