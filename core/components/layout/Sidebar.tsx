import { Box, Flex, HStack, Icon, Image, Stack, Text } from "@chakra-ui/react";
import { NavLink } from "react-router-dom";
import logo from "@/assets/logo.avif";
import { useAuth } from "@/core/hooks/useAuth";
import type { NavItem } from "@/core/types";

export function Brand() {
  return (
    <HStack gap="2" px="2">
      <Flex
        boxSize="9"
        align="center"
        justify="center"
        borderRadius="lg"
        bg="teal.solid"
        color="white">
        <Image src={logo} alt="MedChain" />
      </Flex>
      <Text fontWeight="bold" fontSize="lg" letterSpacing="tight">
        MedChain
      </Text>
    </HStack>
  );
}

interface SidebarNavProps {
  nav: NavItem[];
  onNavigate?: () => void;
}

export function SidebarNav({ nav, onNavigate }: SidebarNavProps) {
  const { hasRole } = useAuth();
  const visible = nav.filter(
    (item) => !item.roles?.length || hasRole(...item.roles),
  );

  return (
    <Stack gap="1">
      {visible.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={onNavigate}
          end={item.path === "/"}>
          {({ isActive }) => (
            <HStack
              gap="3"
              px="3"
              py="2"
              borderRadius="md"
              fontWeight="medium"
              textStyle="sm"
              bg={isActive ? "teal.subtle" : "transparent"}
              color={isActive ? "teal.fg" : "fg.muted"}
              _hover={{
                bg: isActive ? "teal.subtle" : "bg.muted",
                color: "fg",
              }}
              transition="background 0.15s">
              <Icon as={item.icon} boxSize="4" />
              <Text>{item.label}</Text>
            </HStack>
          )}
        </NavLink>
      ))}
    </Stack>
  );
}

export function Sidebar({ nav }: { nav: NavItem[] }) {
  return (
    <Box
      as="aside"
      display={{ base: "none", lg: "block" }}
      w="64"
      flexShrink={0}
      borderRightWidth="1px"
      bg="bg"
      position="sticky"
      top="0"
      h="100vh"
      px="4"
      py="5">
      <Stack gap="8">
        <Brand />
        <SidebarNav nav={nav} />
      </Stack>
    </Box>
  );
}
