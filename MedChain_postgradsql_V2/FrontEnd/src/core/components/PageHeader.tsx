import { Flex, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, icon, actions }: PageHeaderProps) {
  return (
    <Flex justify="space-between" align={{ base: 'start', md: 'center' }} gap="4" mb="6" wrap="wrap">
      <HStack gap="3" align="start">
        {icon && (
          <Flex
            boxSize="10"
            align="center"
            justify="center"
            borderRadius="lg"
            bg="teal.subtle"
            color="teal.fg"
            fontSize="xl"
          >
            {icon}
          </Flex>
        )}
        <Stack gap="0.5">
          <Heading size="xl">{title}</Heading>
          {description && (
            <Text color="fg.muted" textStyle="sm">
              {description}
            </Text>
          )}
        </Stack>
      </HStack>
      {actions && <HStack gap="2">{actions}</HStack>}
    </Flex>
  );
}
