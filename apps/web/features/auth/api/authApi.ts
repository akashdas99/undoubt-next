import { apiRequest, httpMethod } from "@/shared/api/request";
import { authEndpoints } from "@/features/auth/api/endpoints";

const post = (path: string, body?: unknown) =>
  apiRequest(path, {
    method: httpMethod.post,
    ...(body !== undefined ? { body } : {}),
  });

export const login = (body: unknown) => post(authEndpoints.login, body);
export const loginAsGuest = () => post(authEndpoints.guest);
export const register = (body: unknown) => post(authEndpoints.register, body);
export const forgotPassword = (body: unknown) =>
  post(authEndpoints.forgotPassword, body);
export const resetPassword = (body: unknown) =>
  post(authEndpoints.resetPassword, body);
export const logout = () => post(authEndpoints.logout);
