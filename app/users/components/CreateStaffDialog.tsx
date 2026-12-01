import { Input } from '@chakra-ui/react';
import { useState } from 'react';

import { FormDialog } from '@/core/components/form/FormDialog';
import { FormField } from '@/core/components/form/FormField';
import { useForm } from '@/core/hooks/useForm';
import { getFieldErrors } from '@/core/utils/errors';
import { hasErrors } from '@/core/utils/validation';

import { useCreateDoctor, useCreateReceptionist } from '../hooks/useUsers';
import { validateDoctor, validateReceptionist } from '../utils/validation';

const INITIAL = { name: '', email: '', password: '', specialty: '' };

interface CreateStaffDialogProps {
  kind: 'doctor' | 'receptionist';
  open: boolean;
  onClose: () => void;
}

export function CreateStaffDialog({ kind, open, onClose }: CreateStaffDialogProps) {
  const { values, setField, reset } = useForm(INITIAL);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const createDoctor = useCreateDoctor();
  const createReceptionist = useCreateReceptionist();
  const mutation = kind === 'doctor' ? createDoctor : createReceptionist;
  const fields = { ...getFieldErrors(mutation.error), ...errors };

  const close = () => {
    reset();
    setErrors({});
    createDoctor.reset();
    createReceptionist.reset();
    onClose();
  };

  const submit = async () => {
    const next = kind === 'doctor' ? validateDoctor(values) : validateReceptionist(values);
    setErrors(next);
    if (hasErrors(next)) return;
    try {
      if (kind === 'doctor') await createDoctor.mutateAsync(values);
      else {
        const { specialty: _ignored, ...rest } = values;
        void _ignored;
        await createReceptionist.mutateAsync(rest);
      }
      close();
    } catch {
      /* handled by mutation onError */
    }
  };

  return (
    <FormDialog
      title={kind === 'doctor' ? 'New doctor' : 'New receptionist'}
      open={open}
      onClose={close}
      onSubmit={submit}
      submitLabel="Create"
      isSubmitting={mutation.isPending}
    >
      <FormField label="Full name" required error={fields.name}>
        <Input value={values.name} onChange={setField('name')} />
      </FormField>
      <FormField label="Email" required error={fields.email}>
        <Input type="email" value={values.email} onChange={setField('email')} />
      </FormField>
      <FormField label="Password" required error={fields.password} helperText="8–72 characters">
        <Input type="password" value={values.password} onChange={setField('password')} />
      </FormField>
      {kind === 'doctor' && (
        <FormField label="Specialty" required error={fields.specialty}>
          <Input value={values.specialty} onChange={setField('specialty')} placeholder="Cardiology" />
        </FormField>
      )}
    </FormDialog>
  );
}
