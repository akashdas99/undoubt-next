import { questionKeys } from "@/shared/cache/questionKeys";
import { useQueryClient } from "@tanstack/react-query";

// These responses carry the viewer's userVote, so drop them when the viewer changes.
export function useResetViewerQueries() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.resetQueries({ queryKey: questionKeys.lists() });
    void queryClient.resetQueries({ queryKey: questionKeys.details() });
  };
}
