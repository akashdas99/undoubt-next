import { PROFILE_STALE_TIME_MS } from "@/shared/config/constants";
import { userKeys } from "@/features/user/api/userKeys";
import { getMe } from "@/features/user/api/userApi";
import { nullOn, httpStatus } from "@/shared/api/request";
import { queryOptions } from "@tanstack/react-query";

export const profileOptions = (cookie?: string) =>
  queryOptions({
    queryKey: userKeys.profile(),
    queryFn: () => getMe(cookie).catch(nullOn(httpStatus.unauthorized)),
    staleTime: PROFILE_STALE_TIME_MS,
    retry: false,
  });
