import { questionKeys } from "@/shared/cache/questionKeys";
import {
  type PaginatedResponse,
  type Question,
  type VoteType,
} from "@/features/question/types";
import { type InfiniteData, type QueryClient } from "@tanstack/react-query";

type InfiniteQuestions = InfiniteData<PaginatedResponse, string | null>;

export function readCachedUserVote(
  queryClient: QueryClient,
  questionId: string,
  slug?: string
): VoteType | null | undefined {
  if (slug) {
    const detail = queryClient.getQueryData<Question>(
      questionKeys.detail(slug)
    );
    if (detail?.id === questionId) return detail.userVote;
  }

  const list = queryClient.getQueryData<InfiniteQuestions>(
    questionKeys.lists()
  );
  for (const page of list?.pages ?? []) {
    const match = page.data?.find((question) => question.id === questionId);
    if (match) return match.userVote;
  }
  return undefined;
}
