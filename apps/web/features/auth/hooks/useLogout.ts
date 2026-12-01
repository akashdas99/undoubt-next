"use client";

import { logout } from "@/features/auth/api/authApi";
import { orNull } from "@/shared/api/request";
import { useResetViewerQueries } from "@/shared/cache/useResetViewerQueries";
import { useRouter } from "next/navigation";

export function useLogout() {
  const router = useRouter();
  const resetViewerQueries = useResetViewerQueries();
  return () => {
    void logout()
      .catch(orNull)
      .then(() => {
        resetViewerQueries();
        router.refresh();
      });
  };
}
