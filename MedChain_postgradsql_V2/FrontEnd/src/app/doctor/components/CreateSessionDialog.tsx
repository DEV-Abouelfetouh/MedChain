import { Input, SimpleGrid, Textarea } from "@chakra-ui/react";
import { useState } from "react";

import { FormDialog } from "@/core/components/form/FormDialog";
import { FormField } from "@/core/components/form/FormField";
import { SelectInput } from "@/core/components/SelectInput";
import { useForm } from "@/core/hooks/useForm";
import { getFieldErrors } from "@/core/utils/errors";
import { compact } from "@/core/utils/format";
import { hasErrors, type FieldErrors } from "@/core/utils/validation";

import { useCreateSession } from "../hooks/useDoctor";
import {
  SESSION_STATUSES,
  type CreateSessionPayload,
  type SessionStatus,
} from "../types";
import {
  SESSION_STATUS_META,
  today,
  validateSession,
  type SessionFormValues,
} from "../utils";

const STATUS_OPTIONS = SESSION_STATUSES.map((s) => ({
  label: SESSION_STATUS_META[s].label,
  value: s,
}));

interface CreateSessionDialogProps {
  patientId: number;
  open: boolean;
  onClose: () => void;
}

export function CreateSessionDialog({
  patientId,
  open,
  onClose,
}: CreateSessionDialogProps) {
  const initial: SessionFormValues = {
    session_type: "",
    status: "low",
    notes: "",
    medicine: "",
    date: today(),
    estimated_time_to_medicine: "",
    next_session: "",
  };

  const { values, setField, reset } = useForm<SessionFormValues>(initial);
  const [errors, setErrors] = useState<FieldErrors<SessionFormValues>>({});
  const create = useCreateSession(patientId);
  const fields = { ...getFieldErrors(create.error), ...errors } as Record<
    string,
    string | undefined
  >;

  const close = () => {
    reset();
    setErrors({});
    create.reset();
    onClose();
  };

  const submit = async () => {
    const next = validateSession(values);
    setErrors(next);
    if (hasErrors(next)) return;
    const payload = compact(values) as CreateSessionPayload;
    payload.status = values.status as SessionStatus;
    try {
      await create.mutateAsync(payload);
      close();
    } catch {
      /* toast shown by hook */
    }
  };

  return (
    <FormDialog
      title="New clinical session"
      open={open}
      onClose={close}
      onSubmit={submit}
      submitLabel="Create session"
      isSubmitting={create.isPending}
      size="lg">
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label="Session type" required error={fields.session_type}>
          <Input
            value={values.session_type}
            onChange={setField("session_type")}
            placeholder="Consultation, Follow-up..."
          />
        </FormField>
        <FormField label="Urgency" required error={fields.status}>
          <SelectInput
            value={values.status}
            onChange={setField("status")}
            options={STATUS_OPTIONS}
          />
        </FormField>
        <FormField label="Date" required error={fields.date}>
          <Input type="date" value={values.date} onChange={setField("date")} />
        </FormField>
        <FormField label="Next session" error={fields.next_session}>
          <Input
            type="date"
            value={values.next_session}
            onChange={setField("next_session")}
          />
        </FormField>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label="Medicine" error={fields.medicine}>
          <Input
            value={values.medicine}
            onChange={setField("medicine")}
            placeholder="Amoxicillin 500mg"
          />
        </FormField>
        <FormField
          label="Estimated time to medicine"
          error={fields.estimated_time_to_medicine}>
          <Input
            value={values.estimated_time_to_medicine}
            onChange={setField("estimated_time_to_medicine")}
            placeholder="7 days"
          />
        </FormField>
      </SimpleGrid>

      <FormField label="Clinical notes" error={fields.notes}>
        <Textarea rows={4} value={values.notes} onChange={setField("notes")} />
      </FormField>
    </FormDialog>
  );
}
