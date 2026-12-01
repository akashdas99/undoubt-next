import { getMe } from "@/features/user/api/userApi";
import { queryKeys } from "@/shared/api/queryKeys";
import { queryOptions } from "@tanstack/react-query";

export const profileOptions = () =>
  queryOptions({
    queryKey: queryKeys.users.profile(),
    queryFn: async () => {
      const { response, error } = await getMe();
      if (error) {
        return null;
      }
      return response;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
