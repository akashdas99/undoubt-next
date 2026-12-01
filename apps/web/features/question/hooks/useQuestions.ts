import {
  questionDetailOptions,
  questionListOptions,
  questionSearchOptions,
} from "@/features/question/api/questionQueries";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

export function useQuestion(slug: string) {
  return useQuery(questionDetailOptions(slug));
}

export function useQuestionsByKeyword(keyword: string) {
  return useQuery(questionSearchOptions(keyword));
}

export function useQuestionsInfinite(
  keyword: string = "",
  userId?: string | null
) {
  return useInfiniteQuery(questionListOptions(keyword, userId));
}
