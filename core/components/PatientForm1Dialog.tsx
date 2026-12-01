import { Input, SimpleGrid } from "@chakra-ui/react";
import { useState } from "react";

import { useForm } from "@/core/hooks/useForm";
import type { CreatePatientPayload } from "@/core/types";
import { getFieldErrors } from "@/core/utils/errors";
import { compact } from "@/core/utils/format";
import {
  hasErrors,
  validatePatientForm1,
  type FieldErrors,
} from "@/core/utils/validation";

import { FormDialog } from "./form/FormDialog";
import { FormField } from "./form/FormField";

const INITIAL = {
  name: "",
  national_id: "",
  birth_date: "",
  phone_1: "",
  phone_2: "",
};

interface PatientForm1DialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreatePatientPayload) => Promise<unknown>;
  isSubmitting?: boolean;
  serverError?: unknown;
}

/**
 * Form_1 (demographic registration). Shared by admin and receptionist features,
 * which only differ in the endpoint they call.
 */
export function PatientForm1Dialog({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  serverError,
}: PatientForm1DialogProps) {
  const { values, setField, reset } = useForm(INITIAL);
  const [errors, setErrors] = useState<FieldErrors<CreatePatientPayload>>({});
  const fields = { ...getFieldErrors(serverError), ...errors } as Record<
    string,
    string | undefined
  >;

  const close = () => {
    reset();
    setErrors({});
    onClose();
  };

  const submit = async () => {
    const next = validatePatientForm1(values);
    setErrors(next);
    if (hasErrors(next)) return;
    try {
      await onSubmit(compact(values) as CreatePatientPayload);
      close();
    } catch {
      /* errors surfaced via serverError / toast */
    }
  };

  return (
    <FormDialog
      title="Register patient (Form 1)"
      open={open}
      onClose={close}
      onSubmit={submit}
      submitLabel="Register"
      isSubmitting={isSubmitting}
      size="lg">
      <FormField label="Full name" required error={fields.name}>
        <Input
          value={values.name}
          onChange={setField("name")}
          placeholder="John Doe"
        />
      </FormField>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label="National ID" required error={fields.national_id}>
          <Input
            value={values.national_id}
            onChange={setField("national_id")}
          />
        </FormField>
        <FormField label="Birth date" required error={fields.birth_date}>
          <Input
            type="date"
            value={values.birth_date}
            onChange={setField("birth_date")}
          />
        </FormField>
        <FormField label="Phone 1" required error={fields.phone_1}>
          <Input
            type="tel"
            value={values.phone_1}
            onChange={setField("phone_1")}
            placeholder="+20..."
          />
        </FormField>
        <FormField label="Phone 2" error={fields.phone_2}>
          <Input
            type="tel"
            value={values.phone_2}
            onChange={setField("phone_2")}
          />
        </FormField>
      </SimpleGrid>
    </FormDialog>
  );
}
