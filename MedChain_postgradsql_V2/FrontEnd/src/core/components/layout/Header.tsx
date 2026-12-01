import {
  Avatar,
  Badge,
  Box,
  CloseButton,
  Drawer,
  Flex,
  HStack,
  IconButton,
  Menu,
  Portal,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { FiChevronDown, FiLogOut, FiMenu } from 'react-icons/fi';

import { useAuth } from '@/core/hooks/useAuth';
import type { NavItem } from '@/core/types';
import { roleLabel } from '@/core/utils/format';

import { Brand, SidebarNav } from './Sidebar';

function MobileNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="start" size="xs">
      <Drawer.Trigger asChild>
        <IconButton aria-label="Open menu" variant="ghost" display={{ base: 'inline-flex', lg: 'none' }}>
          <FiMenu />
        </IconButton>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content>
            <Drawer.Header>
              <Brand />
            </Drawer.Header>
            <Drawer.Body>
              <SidebarNav nav={nav} onNavigate={() => setOpen(false)} />
            </Drawer.Body>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}

function UserMenu() {
  const { user, signOut } = useAuth();
  if (!user) return null;

  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <HStack as="button" gap="3" cursor="pointer" px="2" py="1" borderRadius="md" _hover={{ bg: 'bg.muted' }}>
          <Avatar.Root size="sm" colorPalette="teal">
            <Avatar.Fallback name={user.name} />
          </Avatar.Root>
          <Stack gap="0" textAlign="start" display={{ base: 'none', md: 'flex' }}>
            <Text textStyle="sm" fontWeight="medium" lineHeight="short">
              {user.name}
            </Text>
            <Text textStyle="xs" color="fg.muted">
              {user.email}
            </Text>
          </Stack>
          <FiChevronDown />
        </HStack>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="56">
            <Box px="3" py="2">
              <Text fontWeight="medium">{user.name}</Text>
              <Badge mt="1" colorPalette="teal" variant="subtle">
                {roleLabel(user.role)}
              </Badge>
            </Box>
            <Menu.Separator />
            <Menu.Item value="logout" color="fg.error" onClick={signOut}>
              <FiLogOut />
              Sign out
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

export function Header({ nav }: { nav: NavItem[] }) {
  return (
    <Flex
      as="header"
      h="16"
      px={{ base: '4', md: '8' }}
      align="center"
      justify="space-between"
      borderBottomWidth="1px"
      bg="bg"
      position="sticky"
      top="0"
      zIndex="docked"
    >
      <HStack>
        <MobileNav nav={nav} />
      </HStack>
      <UserMenu />
    </Flex>
  );
}
