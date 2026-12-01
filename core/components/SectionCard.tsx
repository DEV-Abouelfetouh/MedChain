import { Card, Heading, HStack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function SectionCard({ title, actions, children }: SectionCardProps) {
  return (
    <Card.Root variant="outline" bg="bg">
      {(title || actions) && (
        <Card.Header>
          <HStack justify="space-between" wrap="wrap" gap="2">
            {title && <Heading size="md">{title}</Heading>}
            {actions}
          </HStack>
        </Card.Header>
      )}
      <Card.Body>{children}</Card.Body>
    </Card.Root>
  );
}
