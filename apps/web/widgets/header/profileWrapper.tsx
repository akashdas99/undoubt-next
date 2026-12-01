import { userKeys } from "@/features/user/api/userKeys";
import { getMe } from "@/features/user/api/userApi";
import getQueryClient from "@/shared/lib/getQueryClient";
import type { ProfileUser } from "@/features/user/types";
import { getSession } from "@/features/auth/api/session";
import { orNull } from "@/shared/api/request";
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
    user = await getMe().catch(orNull);
  }

  queryClient.setQueryData(userKeys.profile(), user);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {render(user)}
    </HydrationBoundary>
  );
}
