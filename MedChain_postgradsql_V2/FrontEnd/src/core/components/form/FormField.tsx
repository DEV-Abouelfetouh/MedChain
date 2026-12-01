import { Field, type FieldRootProps } from '@chakra-ui/react';
import type { ReactNode } from 'react';

interface FormFieldProps extends Omit<FieldRootProps, 'label'> {
  label: ReactNode;
  error?: string;
  helperText?: ReactNode;
  children: ReactNode;
}

/** Label + control + helper/error text, wired to Chakra's Field. */
export function FormField({ label, error, helperText, required, children, ...rest }: FormFieldProps) {
  return (
    <Field.Root invalid={!!error} required={required} {...rest}>
      <Field.Label>
        {label}
        {required && <Field.RequiredIndicator />}
      </Field.Label>
      {children}
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
}
