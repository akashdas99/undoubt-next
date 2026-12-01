"use client";

import { userKeys } from "@/features/user/api/userKeys";
import { profileOptions } from "@/features/user/api/userQueries";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function useProfile(enabled = false) {
  return useQuery({ ...profileOptions(), enabled });
}

export function useInvalidateProfile() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: userKeys.profile() });
  };
}
