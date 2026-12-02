import { answerKeys } from "@/features/answer/api/answerKeys";
import { fetchAnswerPage } from "@/features/answer/api/answerApi";
import { infiniteQueryOptions } from "@tanstack/react-query";

export const answersInfiniteOptions = (slug: string) =>
  infiniteQueryOptions({
    queryKey: answerKeys.list(slug),
    queryFn: ({ pageParam }) => fetchAnswerPage(slug, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });
