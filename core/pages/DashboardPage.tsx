import { Box, Flex, Heading, Icon, SimpleGrid, Text } from '@chakra-ui/react';
import { FiChevronRight, FiHome } from 'react-icons/fi';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/core/components/PageHeader';
import { useAuth } from '@/core/hooks/useAuth';
import type { NavItem } from '@/core/types';
import { roleLabel } from '@/core/utils/format';

export function DashboardPage({ nav }: { nav: NavItem[] }) {
  const { user, hasRole } = useAuth();
  const shortcuts = nav.filter(
    (item) => item.path !== '/' && (!item.roles?.length || hasRole(...item.roles)),
  );

  return (
    <>
      <PageHeader
        icon={<FiHome />}
        title={`Welcome back, ${user?.name ?? ''}`}
        description={`Signed in as ${roleLabel(user?.role)}. Choose where to start.`}
      />
      <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap="4">
        {shortcuts.map((item) => (
          <Link key={item.path} to={item.path}>
            <Flex
              p="5"
              bg="bg"
              borderWidth="1px"
              borderRadius="xl"
              align="center"
              gap="4"
              _hover={{ borderColor: 'teal.emphasized', shadow: 'sm' }}
              transition="all 0.15s"
            >
              <Flex boxSize="11" align="center" justify="center" borderRadius="lg" bg="teal.subtle" color="teal.fg">
                <Icon as={item.icon} boxSize="5" />
              </Flex>
              <Box flex="1">
                <Heading size="sm">{item.label}</Heading>
                <Text textStyle="xs" color="fg.muted">
                  Open {item.label.toLowerCase()}
                </Text>
              </Box>
              <FiChevronRight />
            </Flex>
          </Link>
        ))}
      </SimpleGrid>
    </>
  );
}
