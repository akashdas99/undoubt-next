import { queryKeys } from "@/shared/api/queryKeys";
import {
  type PaginatedResponse,
  type Question,
} from "@/features/question/types";
import { type InfiniteData, type QueryClient } from "@tanstack/react-query";

type InfiniteQuestions = InfiniteData<PaginatedResponse, string | null>;

export function readCachedUserVote(
  queryClient: QueryClient,
  questionId: string,
  userId: string | null | undefined,
  slug?: string
): number | null | undefined {
  if (slug) {
    const detail = queryClient.getQueryData<Question>(
      queryKeys.questions.detail(slug)
    );
    if (detail?.id === questionId) return detail.userVote;
  }

  const lists = queryClient.getQueriesData<InfiniteQuestions>({
    queryKey: queryKeys.questions.lists(),
    predicate: (query) => (query.queryKey.at(-1) ?? null) === (userId ?? null),
  });
  for (const [, data] of lists) {
    for (const page of data?.pages ?? []) {
      const match = page.data?.find((question) => question.id === questionId);
      if (match) return match.userVote;
    }
  }
  return undefined;
}
