
import { useMutation } from "@tanstack/react-query";
import { notify } from "@/core/components/notify";
import { usersApi } from "../api/usersApi";
import type { UpdateUserStatusPayload } from "../types";



export function useCreateDoctor() {
  return useMutation({
    mutationFn: usersApi.createDoctor,
    onSuccess: (user) => {
      notify.success("Doctor created", `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, "Could not create doctor"),
  });
}

export function useCreateReceptionist() {
  return useMutation({
    mutationFn: usersApi.createReceptionist,
    onSuccess: (user) => {
      notify.success("Receptionist created", `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, "Could not create receptionist"),
  });
}

export function useUpdateUserStatus() {
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: UpdateUserStatusPayload & { id: number }) =>
      usersApi.updateUserStatus(id, payload),
    onSuccess: (user) => {
      notify.success(
        `User ${user.is_active ? "activated" : "deactivated"}`,
        user.name,
      );
    },
    onError: (error) => notify.error(error, "Could not update user status"),
  });
}
