import { apiRequest, httpMethod, type ApiRequest } from "@/shared/api/request";
import { authEndpoints } from "@/features/auth/api/endpoints";
import type { Viewer } from "@/features/auth/types";

export const fetchSession = (request: ApiRequest = apiRequest) =>
  request<{ data: Viewer | null }>(authEndpoints.session, {
    method: httpMethod.get,
  });

const post = (path: string, body?: unknown) =>
  apiRequest(path, {
    method: httpMethod.post,
    ...(body !== undefined ? { body } : {}),
  });

export const login = (body: unknown) => post(authEndpoints.login, body);
export const register = (body: unknown) => post(authEndpoints.register, body);
export const forgotPassword = (body: unknown) =>
  post(authEndpoints.forgotPassword, body);
export const resetPassword = (body: unknown) =>
  post(authEndpoints.resetPassword, body);
export const logout = () => post(authEndpoints.logout);
