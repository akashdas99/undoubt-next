import { apiRequest, httpMethod } from "@/lib/api/request";
import { questionEndpoints } from "@/features/question/api/endpoints";
import { fetchQuestionPage } from "@/features/question/api/fetchQuestionPage";
import { type Question } from "@/features/question/types";
import { queryKeys } from "@/lib/queries/keys";
import { QUESTIONS_PER_PAGE } from "@/lib/constants";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

type SearchResult = { label: string; value: string };

export function useQuestion(slug: string) {
  return useQuery({
    queryKey: queryKeys.questions.detail(slug),
    queryFn: async () => {
      const { response, error } = await apiRequest<Question>(
        questionEndpoints.bySlug(slug),
        { method: httpMethod.get }
      );
      if (error || !response) {
        return null;
      }
      return response;
    },
    enabled: !!slug,
  });
}

export function useQuestionsByKeyword(keyword: string) {
  return useQuery<SearchResult[]>({
    queryKey: queryKeys.questions.search(keyword),
    queryFn: async () => {
      const page = await fetchQuestionPage(apiRequest, { keyword });
      return page.data.map((q) => ({ label: q.title, value: q.slug }));
    },
    enabled: !!keyword,
  });
}

export function useQuestionsInfinite(
  keyword: string = "",
  userId?: string | null
) {
  return useInfiniteQuery({
    queryKey: queryKeys.questions.list(keyword, userId),
    queryFn: ({ pageParam }) =>
      fetchQuestionPage(apiRequest, {
        cursor: pageParam ?? undefined,
        limit: QUESTIONS_PER_PAGE,
        keyword,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });
}
