import { serverReq } from "@/shared/api/with-session";
import { fetchSession } from "@/features/auth/api/authApi";
import type { Viewer } from "@/features/auth/types";
import { cache } from "react";

export type { Viewer };

export const getSession = cache(async (): Promise<Viewer | null> => {
  const { response } = await fetchSession(serverReq);
  return response?.data ?? null;
});
