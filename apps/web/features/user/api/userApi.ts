import { apiRequest, httpMethod } from "@/shared/api/request";
import { userEndpoints } from "@/features/user/api/endpoints";
import type {
  Contributor,
  ProfileUser,
  PublicUser,
} from "@/features/user/types";

export const getUser = <T extends PublicUser>(
  userName: string,
  cookie?: string
) =>
  apiRequest<T>(userEndpoints.byUserName(userName), {
    method: httpMethod.get,
    cookie,
  });

export async function getMe(cookie?: string) {
  const { data: viewer } = await apiRequest<{
    data: Pick<ProfileUser, "userName"> | null;
  }>(userEndpoints.session, { method: httpMethod.get, cookie });
  return viewer ? getUser<ProfileUser>(viewer.userName, cookie) : null;
}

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
