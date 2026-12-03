import { questionKeys } from "@/shared/cache/questionKeys";
import {
  type PaginatedResponse,
  type Question,
} from "@/features/question/types";
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";

type InfiniteQuestions = InfiniteData<PaginatedResponse, string | null>;
type QuestionPatch =
  | Partial<Question>
  | ((question: Question) => Partial<Question>);

function applyQuestionPatch(question: Question, patch: QuestionPatch) {
  const next = typeof patch === "function" ? patch(question) : patch;
  return { ...question, ...next };
}

export function useUpdateQuestionCache() {
  const queryClient = useQueryClient();
  const listsKey = questionKeys.lists();
  const detailsKey = questionKeys.details();

  const updateQuestion = (questionId: string, patch: QuestionPatch) => {
    queryClient.setQueriesData<InfiniteQuestions>(
      { queryKey: listsKey },
      (old) => {
        if (!old) return old;

        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data?.map((question) =>
              question.id === questionId
                ? applyQuestionPatch(question, patch)
                : question
            ),
          })),
        };
      }
    );

    for (const queryKey of [detailsKey, questionKeys.edits()]) {
      queryClient.setQueriesData<Question>({ queryKey }, (old) =>
        old?.id === questionId ? applyQuestionPatch(old, patch) : old
      );
    }
  };

  const removeQuestion = (questionId: string) => {
    queryClient.setQueriesData<InfiniteQuestions>(
      { queryKey: listsKey },
      (old) => {
        if (!old) return old;

        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data?.filter((question) => question.id !== questionId),
          })),
        };
      }
    );

    queryClient
      .getQueriesData<Question>({ queryKey: detailsKey })
      .forEach(([key, question]) => {
        if (question?.id === questionId) {
          queryClient.removeQueries({ queryKey: key });
        }
      });
  };

  return {
    updateQuestion,
    removeQuestion,
  };
}
