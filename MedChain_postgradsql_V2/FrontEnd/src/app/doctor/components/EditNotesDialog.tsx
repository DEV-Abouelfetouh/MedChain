import { Textarea } from '@chakra-ui/react';
import { useState } from 'react';


import { getFieldErrors } from '@/core/utils/errors';

import { useUpdateSessionNotes } from '../hooks/useDoctor';
import type { Session } from '../types';
import { FormDialog, FormField } from '@/core/components';

interface EditNotesDialogProps {
  patientId: number;
  session: Session | null;
  onClose: () => void;
}

export function EditNotesDialog({ patientId, session, onClose }: EditNotesDialogProps) {
  const [notes, setNotes] = useState(session?.notes ?? '');
  const [error, setError] = useState<string>();
  const update = useUpdateSessionNotes(patientId);

  const submit = async () => {
    if (!notes.trim()) {
      setError('Notes cannot be empty');
      return;
    }
    if (notes.length > 5000) {
      setError('Max 5000 characters');
      return;
    }
    if (!session) return;
    try {
      await update.mutateAsync({ sessionId: session.id, notes: notes.trim() });
      onClose();
    } catch {
      /* toast shown by hook */
    }
  };

  return (
    <FormDialog
      title={`Update notes — ${session?.session_type ?? ''}`}
      open={!!session}
      onClose={onClose}
      onSubmit={submit}
      submitLabel="Save notes"
      isSubmitting={update.isPending}
    >
      <FormField label="Notes" required error={error ?? getFieldErrors(update.error).notes}>
        <Textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </FormField>
    </FormDialog>
  );
}
