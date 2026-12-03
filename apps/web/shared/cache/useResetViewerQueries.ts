import { questionKeys } from "@/shared/cache/questionKeys";
import { useQueryClient } from "@tanstack/react-query";

// These responses carry the viewer's userVote. Mark them stale without refetching:
// router.refresh() delivers fresh server data that overwrites them.
export function useResetViewerQueries() {
  const queryClient = useQueryClient();

  return () => {
    for (const queryKey of [
      questionKeys.lists(),
      questionKeys.details(),
    ]) {
      void queryClient.invalidateQueries({ queryKey, refetchType: "none" });
    }
  };
}
