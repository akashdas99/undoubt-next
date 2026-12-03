import { apiRequest, httpMethod, orNull } from "@/shared/api/request";
import { sessionCookie } from "@/shared/api/sessionCookie";
import { authEndpoints } from "@/features/auth/api/endpoints";
import type { Viewer } from "@/features/auth/types";
import { cache } from "react";

export type { Viewer };

export const getSession = cache(async (): Promise<Viewer | null> => {
  const response = await apiRequest<{ data: Viewer | null }>(
    authEndpoints.session,
    {
      method: httpMethod.get,
      cookie: await sessionCookie(),
    }
  ).catch(orNull);
  return response?.data ?? null;
});
