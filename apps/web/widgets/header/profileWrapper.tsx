import { profileOptions } from "@/features/user/api/userQueries";
import getQueryClient from "@/shared/lib/getQueryClient";
import type { ProfileUser } from "@/features/user/types";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

export async function ProfileWrapper({
  render,
}: {
  render: (user: ProfileUser | null) => React.ReactNode;
}) {
  const queryClient = getQueryClient();
  const user = await queryClient.fetchQuery(profileOptions());

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {render(user)}
    </HydrationBoundary>
  );
}
