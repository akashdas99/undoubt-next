import { questionKeys } from "@/shared/cache/questionKeys";
import { answerKeys } from "@/features/answer/api/answerKeys";
import {
  type AnswerListItem,
  type AnswerListPage,
} from "@/features/answer/types";
import { type AnswersCountData } from "@/shared/types/answersCount";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";

export function useUpsertCachedAnswer(slug: string) {
  const queryClient = useQueryClient();

  return async (answer: AnswerListItem) => {
    const queryKey = answerKeys.list(slug);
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
    const queryKey = answerKeys.list(slug);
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
      questionKeys.stats(slug),
      (cached) =>
        cached && {
          answersCount: Math.max(0, cached.answersCount + delta),
        }
    );
}
