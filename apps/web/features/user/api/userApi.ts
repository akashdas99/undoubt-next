import { apiRequest, httpMethod, type ApiRequest } from "@/shared/api/request";
import { userEndpoints } from "@/features/user/api/endpoints";
import type { Contributor, ProfileUser } from "@/features/user/types";

export const getMe = (request: ApiRequest = apiRequest) =>
  request<ProfileUser>(userEndpoints.me, { method: httpMethod.get });

export const getUser = (id: string, request: ApiRequest = apiRequest) =>
  request(userEndpoints.byId(id), { method: httpMethod.get });

export const getTopContributors = (
  limit: number,
  request: ApiRequest = apiRequest
) =>
  request<Contributor[]>(userEndpoints.top, {
    method: httpMethod.get,
    searchParams: { limit },
  });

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
