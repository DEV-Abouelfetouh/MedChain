import { Button, Center, EmptyState as ChakraEmptyState, Spinner, Text, VStack } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { FiAlertTriangle, FiInbox } from 'react-icons/fi';

import { getErrorMessage } from '@/core/utils/errors';

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <Center py="16">
      <VStack gap="3">
        <Spinner size="lg" color="teal.500" />
        <Text color="fg.muted" textStyle="sm">
          {label}
        </Text>
      </VStack>
    </Center>
  );
}

interface EmptyStateProps {
  title?: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title = 'Nothing here yet',
  description,
  icon = <FiInbox />,
  action,
}: EmptyStateProps) {
  return (
    <ChakraEmptyState.Root>
      <ChakraEmptyState.Content>
        <ChakraEmptyState.Indicator>{icon}</ChakraEmptyState.Indicator>
        <VStack textAlign="center">
          <ChakraEmptyState.Title>{title}</ChakraEmptyState.Title>
          {description && (
            <ChakraEmptyState.Description>{description}</ChakraEmptyState.Description>
          )}
        </VStack>
        {action}
      </ChakraEmptyState.Content>
    </ChakraEmptyState.Root>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={<FiAlertTriangle color="var(--chakra-colors-red-500)" />}
      title="Could not load data"
      description={getErrorMessage(error)}
      action={
        onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  );
}
