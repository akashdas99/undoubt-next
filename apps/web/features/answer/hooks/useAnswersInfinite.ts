import { answersInfiniteOptions } from "@/features/answer/api/answerQueries";
import { useInfiniteQuery } from "@tanstack/react-query";

export function useAnswersInfinite(slug: string) {
  return useInfiniteQuery(answersInfiniteOptions(slug));
}
