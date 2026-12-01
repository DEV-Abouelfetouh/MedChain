import { Input, SimpleGrid, Textarea } from "@chakra-ui/react";
import { useState } from "react";

import { FormDialog } from "@/core/components/form/FormDialog";
import { FormField } from "@/core/components/form/FormField";
import { SelectInput } from "@/core/components/SelectInput";
import { BLOOD_TYPES, type BloodType } from "@/core/types";
import { getFieldErrors } from "@/core/utils/errors";

import { useCompleteOnboarding } from "../hooks/useDoctor";
import type { DoctorPatient } from "../types";

const BLOOD_OPTIONS = BLOOD_TYPES.map((b) => ({ label: b, value: b }));

interface OnboardingDialogProps {
  patient: DoctorPatient;
  open: boolean;
  onClose: () => void;
}

/** Form_2 medical onboarding dialog (PUT /doctor/patients/:id/onboarding). */
export function OnboardingDialog({
  patient,
  open,
  onClose,
}: OnboardingDialogProps) {
  const [bloodType, setBloodType] = useState<BloodType>(
    patient.blood_type ?? "O+",
  );
  const [allergies, setAllergies] = useState(patient.allergies ?? "");
  const [chronic, setChronic] = useState(patient.chronic_conditions ?? "");
  const mutation = useCompleteOnboarding(patient.id);
  const fields = getFieldErrors(mutation.error);

  const submit = async () => {
    try {
      await mutation.mutateAsync({
        blood_type: bloodType,
        allergies: allergies.trim(),
        chronic_conditions: chronic.trim(),
      });
      onClose();
    } catch {
      /* toast shown by hook */
    }
  };

  return (
    <FormDialog
      title="Medical onboarding (Form 2)"
      open={open}
      onClose={onClose}
      onSubmit={submit}
      submitLabel="Save medical profile"
      isSubmitting={mutation.isPending}
      size="lg">
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label="Patient">
          <Input value={patient.name} readOnly />
        </FormField>
        <FormField label="Blood type" required error={fields.blood_type}>
          <SelectInput
            value={bloodType}
            onChange={(e) => setBloodType(e.target.value as BloodType)}
            options={BLOOD_OPTIONS}
          />
        </FormField>
      </SimpleGrid>

      <FormField label="Allergies" error={fields.allergies}>
        <Textarea
          rows={3}
          value={allergies}
          onChange={(e) => setAllergies(e.target.value)}
          placeholder="Penicillin, peanuts, none..."
        />
      </FormField>

      <FormField label="Chronic conditions" error={fields.chronic_conditions}>
        <Textarea
          rows={3}
          value={chronic}
          onChange={(e) => setChronic(e.target.value)}
          placeholder="Hypertension, diabetes..."
        />
      </FormField>
    </FormDialog>
  );
}
