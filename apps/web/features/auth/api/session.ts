import { apiRequest, httpMethod, orNull } from "@/shared/api/request";
import { sessionCookie } from "@/shared/api/sessionCookie";
import { userEndpoints } from "@/features/user/api/endpoints";
import type { Viewer } from "@/features/auth/types";
import { cache } from "react";

export type { Viewer };

export const getSession = cache(async (): Promise<Viewer | null> => {
  const response = await apiRequest<{ data: Viewer | null }>(
    userEndpoints.session,
    {
      method: httpMethod.get,
      cookie: await sessionCookie(),
    }
  ).catch(orNull);
  return response?.data ?? null;
});
