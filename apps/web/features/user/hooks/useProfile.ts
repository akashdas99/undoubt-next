"use client";

import { profileOptions } from "@/features/user/api/userQueries";
import { queryKeys } from "@/shared/api/queryKeys";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function useProfile(enabled = false) {
  return useQuery({ ...profileOptions(), enabled });
}

export function useInvalidateProfile() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.profile() });
  };
}
