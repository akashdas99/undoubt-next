// Fails the build if server code resolves here and would send no cookie.
import "client-only";

export { apiRequest as privateReq } from "@/shared/api/request";
