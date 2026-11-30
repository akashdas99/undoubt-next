import { apiRequest, httpMethod, type ApiRequest } from "@/lib/api/request";
import { answerEndpoints } from "@/lib/domain/endpoints";
import { queryKeys } from "@/lib/queries/keys";
import type { AnswersCountData } from "@/lib/queries/questions";
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";

export type AnswerListItem = {
  id: string;
  description: string;
  authorId: string;
  questionId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  author: { name: string; profilePicture: string | null };
};

export type Answer = Omit<AnswerListItem, "author">;

export type AnswerListPage = {
  data: AnswerListItem[];
  pagination: {
    nextCursor: string | null;
  };
};

export async function fetchAnswerPage(
  request: ApiRequest,
  slug: string,
  cursor: string | null
): Promise<AnswerListPage> {
  const { response, error } = await request<AnswerListPage>(
    answerEndpoints.list(slug),
    {
      method: httpMethod.get,
      searchParams: { cursor: cursor ?? undefined },
    }
  );
  if (error) {
    throw error;
  }
  if (!response?.data) {
    throw new Error("Could not load answers");
  }
  return response;
}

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
