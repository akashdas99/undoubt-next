import { questionKeys } from "@/shared/cache/questionKeys";
import { nullOn, httpStatus } from "@/shared/api/request";
import {
  fetchQuestionPage,
  getQuestion,
  getQuestionStats,
} from "@/features/question/api/questionApi";
import type { AnswersCountData } from "@/shared/types/answersCount";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

export const questionListOptions = (cookie?: string) =>
  infiniteQueryOptions({
    queryKey: questionKeys.lists(),
    queryFn: ({ pageParam }) =>
      fetchQuestionPage({ cursor: pageParam ?? undefined }, cookie),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });

export const questionDetailOptions = (slug: string) =>
  queryOptions({
    queryKey: questionKeys.detail(slug),
    queryFn: () => getQuestion(slug).catch(nullOn(httpStatus.notFound)),
    enabled: !!slug,
  });

export const questionEditOptions = (slug: string) =>
  queryOptions({
    queryKey: questionKeys.edit(slug),
    queryFn: () => getQuestion(slug).catch(nullOn(httpStatus.notFound)),
    staleTime: 0,
  });

export const questionSearchOptions = (keyword: string) =>
  queryOptions({
    queryKey: questionKeys.search(keyword),
    queryFn: async () => {
      const page = await fetchQuestionPage({ keyword });
      return page.data.map((q) => ({ label: q.title, value: q.slug }));
    },
    enabled: !!keyword,
  });

export const answersCountOptions = (slug: string) =>
  queryOptions({
    queryKey: questionKeys.stats(slug),
    queryFn: async (): Promise<AnswersCountData> => {
      const { answersCount } = await getQuestionStats(slug);
      return { answersCount };
    },
  });
