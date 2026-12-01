import { Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";

import { FormDialog } from "@/core/components/form/FormDialog";
import { FormField } from "@/core/components/form/FormField";
import { getFieldErrors } from "@/core/utils/errors";
import BaseSelect, {
  type BaseSelectOptionsType,
} from "@/core/components/form/BaseSelect";
import { useGetDoctors } from "@/app/users/hooks/usersQuery";

import { useAssignDoctor } from "../hooks/usePatients";
import type { AdminPatient } from "../types";

interface AssignDoctorDialogProps {
  patient: AdminPatient | null;
  onClose: () => void;
}

export function AssignDoctorDialog({
  patient,
  onClose,
}: AssignDoctorDialogProps) {
  const [doctorId, setDoctorId] = useState("");
  const [error, setError] = useState<string>();
  const assign = useAssignDoctor();
  const doctorsQuery = useGetDoctors({ is_active: true, limit: 100 }, !!patient);

  const doctorOptions: BaseSelectOptionsType[] = useMemo(
    () =>
      (doctorsQuery.data?.items ?? []).map((doc) => ({
        label: doc.specialty ? `${doc.name} (${doc.specialty})` : doc.name,
        value: String(doc.id),
      })),
    [doctorsQuery.data?.items],
  );

  const close = () => {
    setDoctorId("");
    setError(undefined);
    assign.reset();
    onClose();
  };

  const submit = async () => {
    const id = Number(doctorId);
    if (!Number.isInteger(id) || id <= 0) {
      setError("Select a valid doctor");
      return;
    }
    if (!patient) return;
    try {
      await assign.mutateAsync({ patientId: patient.id, doctorId: id });
      close();
    } catch {
      /* toast shown by hook */
    }
  };

  return (
    <FormDialog
      title="Assign doctor"
      open={!!patient}
      onClose={close}
      onSubmit={submit}
      submitLabel="Assign"
      isSubmitting={assign.isPending}
      size="sm">
      <Text textStyle="sm" color="fg.muted">
        Patient: <b>{patient?.name}</b>
        {patient?.current_doctor_id
          ? ` — currently doctor #${patient.current_doctor_id}`
          : " — unassigned"}
      </Text>
      <FormField
        label="Doctor Name"
        required
        error={error ?? getFieldErrors(assign.error).doctor_id}>
        <BaseSelect
          options={doctorOptions}
          placeholder="Select a doctor"
          loading={doctorsQuery.isLoading}
          value={doctorId ? [doctorId] : []}
          onValueChange={(e) => {
            setDoctorId(e.value[0] ?? "");
            setError(undefined);
          }}
        />
      </FormField>
    </FormDialog>
  );
}
