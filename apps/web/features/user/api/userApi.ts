import { apiRequest, httpMethod } from "@/shared/api/request";
import { privateReq } from "#transport";
import { userEndpoints } from "@/features/user/api/endpoints";
import type { Contributor, ProfileUser } from "@/features/user/types";

export const getMe = () =>
  privateReq<ProfileUser>(userEndpoints.me, { method: httpMethod.get });

export const getUser = (id: string) =>
  apiRequest(userEndpoints.byId(id), { method: httpMethod.get });

export const getTopContributors = () =>
  apiRequest<Contributor[]>(userEndpoints.top, { method: httpMethod.get });

export const updateProfilePicture = (
  id: string,
  pathname: string,
  headers: Record<string, string>
) =>
  apiRequest(userEndpoints.profilePicture(id), {
    method: httpMethod.patch,
    headers,
    body: { pathname },
  });
