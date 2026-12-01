import { apiRequest, type ApiRequest } from "@/shared/api/request";
import { queryKeys } from "@/shared/api/queryKeys";
import { fetchAnswerPage } from "@/features/answer/api/answerApi";
import { infiniteQueryOptions } from "@tanstack/react-query";

export const answerListOptions = (
  slug: string,
  request: ApiRequest = apiRequest
) =>
  // `request` only picks server or browser transport, so both share one key.
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  infiniteQueryOptions({
    queryKey: queryKeys.answers.list(slug),
    queryFn: ({ pageParam }) => fetchAnswerPage(slug, pageParam, request),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });
