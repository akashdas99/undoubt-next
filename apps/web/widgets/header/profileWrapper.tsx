import { profileOptions } from "@/features/user/api/userQueries";
import { sessionCookie } from "@/shared/api/sessionCookie";
import getQueryClient from "@/shared/lib/getQueryClient";
import type { ProfileUser } from "@/features/user/types";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { io } from "next/cache";

export async function ProfileWrapper({
  render,
}: {
  render: (user: ProfileUser | null) => React.ReactNode;
}) {
  const cookie = await sessionCookie();
  const queryClient = getQueryClient();
  const user = cookie
    ? await queryClient.query(profileOptions(cookie))
    : null;
  // Hydration keeps omitted queries, so a logged-out viewer needs an explicit null.
  if (!cookie) {
    // TanStack Query reads Date.now(), which is not allowed while prerendering.
    await io();
    queryClient.setQueryData(profileOptions().queryKey, null);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {render(user)}
    </HydrationBoundary>
  );
}
