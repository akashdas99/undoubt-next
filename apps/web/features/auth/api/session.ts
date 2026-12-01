import { httpMethod, orNull } from "@/shared/api/request";
import { serverReq } from "@/shared/api/serverRequest";
import { authEndpoints } from "@/features/auth/api/endpoints";
import type { Viewer } from "@/features/auth/types";
import { cache } from "react";

export type { Viewer };

export const getSession = cache(async (): Promise<Viewer | null> => {
  const response = await serverReq<{ data: Viewer | null }>(
    authEndpoints.session,
    {
      method: httpMethod.get,
    }
  ).catch(orNull);
  return response?.data ?? null;
});
