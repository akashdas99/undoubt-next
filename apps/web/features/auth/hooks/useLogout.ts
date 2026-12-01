"use client";

import { logout } from "@/features/auth/api/authApi";
import { useRouter } from "next/navigation";

export function useLogout() {
  const router = useRouter();
  return () => {
    void logout().then(() => {
      router.refresh();
    });
  };
}
