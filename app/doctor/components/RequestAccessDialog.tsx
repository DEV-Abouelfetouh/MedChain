import { Input, Textarea } from "@chakra-ui/react";
import { useState } from "react";

import { FormDialog } from "@/core/components/form/FormDialog";
import { FormField } from "@/core/components/form/FormField";
import { getFieldErrors } from "@/core/utils/errors";

import { useRequestAccess } from "../hooks/useDoctor";

interface RequestAccessDialogProps {
  open: boolean;
  onClose: () => void;
  defaultPatientId?: number;
}

/** POST /doctor/patients/:id/request-access (doctor role). */
export function RequestAccessDialog({
  open,
  onClose,
  defaultPatientId,
}: RequestAccessDialogProps) {
  const [patientId, setPatientId] = useState(
    defaultPatientId ? String(defaultPatientId) : "",
  );
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const request = useRequestAccess();

  const close = () => {
    setError(undefined);
    request.reset();
    onClose();
  };

  const submit = async () => {
    const id = Number(patientId);
    if (!Number.isInteger(id) || id <= 0) {
      setError("Enter a valid patient ID");
      return;
    }
    try {
      await request.mutateAsync({
        patientId: id,
        reason: reason.trim() || undefined,
      });
      setReason("");
      close();
    } catch {
      /* toast shown by hook */
    }
  };

  return (
    <FormDialog
      title="Request patient access"
      open={open}
      onClose={close}
      onSubmit={submit}
      submitLabel="Send request"
      isSubmitting={request.isPending}
      size="sm">
      <FormField label="Patient ID" required error={error}>
        <Input
          type="number"
          min={1}
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
        />
      </FormField>
      <FormField label="Reason" error={getFieldErrors(request.error).reason}>
        <Textarea
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Covering shift, consultation..."
        />
      </FormField>
    </FormDialog>
  );
}
