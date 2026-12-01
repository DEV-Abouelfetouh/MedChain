import { Alert, Badge, Button, DataList, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { FiArrowLeft, FiClipboard, FiKey, FiPlus } from 'react-icons/fi';
import { Link, useParams } from 'react-router-dom';

import { PageHeader } from '@/core/components/PageHeader';
import { PaginationBar } from '@/core/components/PaginationBar';
import { SectionCard } from '@/core/components/SectionCard';
import { ErrorState, LoadingState } from '@/core/components/States';
import { useAuth } from '@/core/hooks/useAuth';
import { usePagination } from '@/core/hooks/usePagination';
import { ROLES } from '@/core/types';
import { isApiError } from '@/core/utils/errors';
import { formatDate } from '@/core/utils/format';

import { CreateSessionDialog } from '../components/CreateSessionDialog';
import { EditNotesDialog } from '../components/EditNotesDialog';
import { OnboardingDialog } from '../components/OnboardingDialog';
import { RequestAccessDialog } from '../components/RequestAccessDialog';
import { SessionsTable } from '../components/SessionsTable';
import { useDoctorPatient, usePatientSessions } from '../hooks/useDoctor';
import { DOCTOR_PATHS } from '../routes';
import type { Session } from '../types';

export function DoctorPatientDetailPage() {
  const { id } = useParams();
  const patientId = Number(id);
  const { user } = useAuth();
  const { page, limit, setPage, setLimit } = usePagination();

  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Session | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);

  const patientQuery = useDoctorPatient(patientId);
  const sessionsQuery = usePatientSessions(patientId, { page, limit }, patientQuery.isSuccess);

  if (patientQuery.isLoading) return <LoadingState label="Loading patient..." />;

  if (patientQuery.isError) {
    const isForbidden = isApiError(patientQuery.error) && patientQuery.error.status === 403;
    return (
      <Stack gap="4">
        <Button asChild variant="ghost" alignSelf="start" size="sm">
          <Link to={DOCTOR_PATHS.LIST}>
            <FiArrowLeft /> Back to patients
          </Link>
        </Button>
        <ErrorState error={patientQuery.error} onRetry={() => patientQuery.refetch()} />
        {isForbidden && user?.role === ROLES.DOCTOR && (
          <HStack justify="center">
            <Button colorPalette="teal" onClick={() => setRequestOpen(true)}>
              <FiKey /> Request access to patient #{patientId}
            </Button>
            <RequestAccessDialog
              open={requestOpen}
              onClose={() => setRequestOpen(false)}
              defaultPatientId={patientId}
            />
          </HStack>
        )}
      </Stack>
    );
  }

  const patient = patientQuery.data!;

  return (
    <Stack gap="6">
      <Button asChild variant="ghost" alignSelf="start" size="sm">
        <Link to={DOCTOR_PATHS.LIST}>
          <FiArrowLeft /> Back to patients
        </Link>
      </Button>

      <PageHeader
        title={patient.name}
        description={`Patient #${patient.id} • National ID ${patient.national_id}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setOnboardingOpen(true)}>
              <FiClipboard /> {patient.onboarding_completed ? 'Update Form 2' : 'Complete Form 2'}
            </Button>
            <Button
              colorPalette="teal"
              disabled={!patient.onboarding_completed}
              onClick={() => setSessionOpen(true)}
            >
              <FiPlus /> New session
            </Button>
          </>
        }
      />

      {!patient.onboarding_completed && (
        <Alert.Root status="warning" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>Medical onboarding (Form 2) must be completed before creating sessions.</Alert.Title>
        </Alert.Root>
      )}

      <SimpleGrid columns={{ base: 1, lg: 2 }} gap="6">
        <SectionCard title="Demographics (Form 1)">
          <DataList.Root orientation="horizontal">
            <DataList.Item>
              <DataList.ItemLabel>Birth date</DataList.ItemLabel>
              <DataList.ItemValue>{formatDate(patient.birth_date)}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Phone 1</DataList.ItemLabel>
              <DataList.ItemValue>{patient.phone_1}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Phone 2</DataList.ItemLabel>
              <DataList.ItemValue>{patient.phone_2 || '—'}</DataList.ItemValue>
            </DataList.Item>
          </DataList.Root>
        </SectionCard>

        <SectionCard
          title="Medical profile (Form 2)"
          actions={
            <Badge colorPalette={patient.onboarding_completed ? 'green' : 'orange'}>
              {patient.onboarding_completed ? 'Completed' : 'Pending'}
            </Badge>
          }
        >
          <DataList.Root orientation="horizontal">
            <DataList.Item>
              <DataList.ItemLabel>Blood type</DataList.ItemLabel>
              <DataList.ItemValue>{patient.blood_type || '—'}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Allergies</DataList.ItemLabel>
              <DataList.ItemValue>
                <Text whiteSpace="pre-wrap">{patient.allergies || 'None recorded'}</Text>
              </DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Chronic</DataList.ItemLabel>
              <DataList.ItemValue>
                <Text whiteSpace="pre-wrap">{patient.chronic_conditions || 'None recorded'}</Text>
              </DataList.ItemValue>
            </DataList.Item>
          </DataList.Root>
        </SectionCard>
      </SimpleGrid>

      <SectionCard title="Clinical sessions">
        <SessionsTable
          data={sessionsQuery.data?.items}
          isLoading={sessionsQuery.isLoading}
          error={sessionsQuery.error}
          onRetry={() => sessionsQuery.refetch()}
          onEditNotes={setEditTarget}
        />
        <PaginationBar meta={sessionsQuery.data?.meta} onPageChange={setPage} onLimitChange={setLimit} />
      </SectionCard>

      <OnboardingDialog
        patient={patient}
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
      <CreateSessionDialog
        patientId={patient.id}
        open={sessionOpen}
        onClose={() => setSessionOpen(false)}
      />
      <EditNotesDialog
        key={editTarget?.id ?? 'none'}
        patientId={patient.id}
        session={editTarget}
        onClose={() => setEditTarget(null)}
      />
    </Stack>
  );
}
