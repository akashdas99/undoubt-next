import { apiRequest } from "@/lib/api/request";
import { fetchAnswerPage } from "@/features/answer/api/fetchAnswerPage";
import {
  type AnswerListItem,
  type AnswerListPage,
} from "@/features/answer/types";
import { queryKeys } from "@/lib/queries/keys";
import { type AnswersCountData } from "@/types/misc";
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";

export function useAnswersInfinite(slug: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.answers.list(slug),
    queryFn: ({ pageParam }) => fetchAnswerPage(apiRequest, slug, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });
}

export function useUpsertCachedAnswer(slug: string) {
  const queryClient = useQueryClient();

  return async (answer: AnswerListItem) => {
    const queryKey = queryKeys.answers.list(slug);
    await queryClient.cancelQueries({ queryKey });

    if (!queryClient.getQueryData(queryKey)) {
      await queryClient.invalidateQueries({ queryKey });
      return;
    }

    queryClient.setQueryData<InfiniteData<AnswerListPage>>(
      queryKey,
      (cached) =>
        cached
          ? {
              ...cached,
              pages: cached.pages.map((page, index) => {
                const others = page.data.filter(
                  (item) => item.id !== answer.id
                );
                return {
                  ...page,
                  data: index === 0 ? [answer, ...others] : others,
                };
              }),
            }
          : cached
    );
  };
}

export function useRemoveCachedAnswer(slug: string) {
  const queryClient = useQueryClient();

  return async (id: string) => {
    const queryKey = queryKeys.answers.list(slug);
    await queryClient.cancelQueries({ queryKey });

    queryClient.setQueryData<InfiniteData<AnswerListPage>>(
      queryKey,
      (cached) =>
        cached
          ? {
              ...cached,
              pages: cached.pages.map((page) => ({
                ...page,
                data: page.data.filter((item) => item.id !== id),
              })),
            }
          : cached
    );
  };
}

export function useAdjustAnswersCount(slug: string) {
  const queryClient = useQueryClient();

  return (delta: number) =>
    queryClient.setQueryData<AnswersCountData>(
      queryKeys.questions.stats(slug),
      (cached) =>
        cached && {
          answersCount: Math.max(0, cached.answersCount + delta),
        }
    );
}
