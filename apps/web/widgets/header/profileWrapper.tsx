import { getMe } from "@/features/user/api/userApi";
import getQueryClient from "@/shared/lib/getQueryClient";
import { queryKeys } from "@/shared/api/queryKeys";
import type { ProfileUser } from "@/features/user/types";
import { getSession } from "@/features/auth/api/session";
import { serverReq } from "@/shared/api/with-session";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

export async function ProfileWrapper({
  render,
}: {
  render: (user: ProfileUser | null) => React.ReactNode;
}) {
  const session = await getSession();
  const queryClient = getQueryClient();

  let user: ProfileUser | null = null;
  if (session?.id) {
    const { response } = await getMe(serverReq);
    user = response ?? null;
  }

  queryClient.setQueryData(queryKeys.users.profile(), user);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {render(user)}
    </HydrationBoundary>
  );
}
