import { Box, Card, Center, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { FiActivity } from 'react-icons/fi';

import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  return (
    <Center minH="100vh" px="4" bgGradient="to-br" gradientFrom="teal.50" gradientTo="blue.50">
      <Card.Root w="full" maxW="md" shadow="lg" borderRadius="2xl">
        <Card.Body p={{ base: '6', md: '10' }}>
          <Stack gap="8">
            <Stack gap="3" align="center" textAlign="center">
              <Flex boxSize="14" align="center" justify="center" borderRadius="xl" bg="teal.solid" color="white">
                <FiActivity size="28" />
              </Flex>
              <Box>
                <Heading size="2xl">MedChain</Heading>
                <Text color="fg.muted" textStyle="sm">
                  Clinic management — sign in to continue
                </Text>
              </Box>
            </Stack>
            <LoginForm />
          </Stack>
        </Card.Body>
      </Card.Root>
    </Center>
  );
}
