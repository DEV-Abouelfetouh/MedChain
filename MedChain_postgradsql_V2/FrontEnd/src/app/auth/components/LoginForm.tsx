import { Alert, Button, Input, InputGroup, Stack } from "@chakra-ui/react";
import { useState, type FormEvent } from "react";
import { FiLock, FiLogIn, FiMail } from "react-icons/fi";

import { FormField } from "@/core/components/form/FormField";
import { useForm } from "@/core/hooks/useForm";
import { getErrorMessage, getFieldErrors } from "@/core/utils/errors";

import { useLogin } from "../hooks/useLogin";
import type { LoginPayload } from "../types";
import { validateLogin } from "../utils/validation";

const INITIAL: LoginPayload = { email: "", password: "" };

export function LoginForm() {
  const { values, setField } = useForm(INITIAL);
  const [errors, setErrors] = useState<
    Partial<Record<keyof LoginPayload, string>>
  >({});
  const login = useLogin();
  const serverFields = getFieldErrors(login.error);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = validateLogin(values);
    setErrors(next);
    if (Object.keys(next).length === 0) login.mutate(values);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="5">
        {login.isError && !Object.keys(serverFields).length && (
          <Alert.Root status="error" borderRadius="md">
            <Alert.Indicator />
            <Alert.Title>{getErrorMessage(login.error)}</Alert.Title>
          </Alert.Root>
        )}

        <FormField
          label="Email"
          required
          error={errors.email ?? serverFields.email}>
          <InputGroup startElement={<FiMail />} w="full">
            <Input
              type="email"
              autoComplete="email"
              placeholder="doctor@clinic.com"
              value={values.email}
              onChange={setField("email")}
            />
          </InputGroup>
        </FormField>

        <FormField
          label="Password"
          required
          error={errors.password ?? serverFields.password}>
          <InputGroup startElement={<FiLock />} w="full">
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={values.password}
              onChange={setField("password")}
            />
          </InputGroup>
        </FormField>

        <Button
          type="submit"
          colorPalette="teal"
          size="lg"
          loading={login.isPending}>
          <FiLogIn /> Sign in
        </Button>
      </Stack>
    </form>
  );
}
