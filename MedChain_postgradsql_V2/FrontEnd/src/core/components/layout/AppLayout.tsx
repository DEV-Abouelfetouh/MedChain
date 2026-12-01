import { Box, Flex } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';

import type { NavItem } from '@/core/types';

import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function AppLayout({ nav }: { nav: NavItem[] }) {
  return (
    <Flex minH="100vh">
      <Sidebar nav={nav} />
      <Flex direction="column" flex="1" minW="0">
        <Header nav={nav} />
        <Box as="main" flex="1" px={{ base: '4', md: '8' }} py="6" maxW="7xl" w="full" mx="auto">
          <Outlet />
        </Box>
      </Flex>
    </Flex>
  );
}
