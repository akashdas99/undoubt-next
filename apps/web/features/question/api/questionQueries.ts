import { apiRequest, type ApiRequest } from "@/shared/api/request";
import {
  fetchQuestionPage,
  getQuestion,
  getQuestionStats,
} from "@/features/question/api/questionApi";
import { queryKeys } from "@/shared/api/queryKeys";
import { QUESTIONS_PER_PAGE } from "@/shared/config/constants";
import type { AnswersCountData } from "@/shared/api/types";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

export const questionListOptions = (
  keyword: string = "",
  userId?: string | null,
  request: ApiRequest = apiRequest
) =>
  // `request` only picks server or browser transport, so both share one key.
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  infiniteQueryOptions({
    queryKey: queryKeys.questions.list(keyword, userId),
    queryFn: ({ pageParam }) =>
      fetchQuestionPage(
        { cursor: pageParam ?? undefined, limit: QUESTIONS_PER_PAGE, keyword },
        request
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });

export const questionDetailOptions = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.questions.detail(slug),
    queryFn: async () => {
      const { response, error } = await getQuestion(slug);
      if (error || !response) {
        return null;
      }
      return response;
    },
    enabled: !!slug,
  });

export const questionSearchOptions = (keyword: string) =>
  queryOptions({
    queryKey: queryKeys.questions.search(keyword),
    queryFn: async () => {
      const page = await fetchQuestionPage({ keyword });
      return page.data.map((q) => ({ label: q.title, value: q.slug }));
    },
    enabled: !!keyword,
  });

export const answersCountOptions = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.questions.stats(slug),
    queryFn: async (): Promise<AnswersCountData> => {
      const { response, error } = await getQuestionStats(slug);
      if (error || !response) throw new Error("Could not load answers count");
      return { answersCount: response.answersCount };
    },
  });
