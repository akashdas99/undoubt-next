"use client";

import { useInfiniteScroll } from "@/shared/hooks/useInfiniteScroll";
import { useQuestionsInfinite } from "@/features/question/hooks/useQuestions";
import { Button } from "@workspace/ui/components/button";
import HomeQuestionCard from "./homeQuestionCard";
import QuestionDeleteModal from "./questionDeleteModal";

export default function InfiniteQuestionList() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useQuestionsInfinite();

  const questions = data?.pages?.flatMap((page) => page.data) ?? [];

  const observerRef = useInfiniteScroll(
    hasNextPage && !isFetching && !isFetchNextPageError,
    fetchNextPage
  );

  if (questions.length === 0 && !isLoading) {
    if (isError) {
      return (
        <div className="flex flex-col items-center gap-sm">
          <p>Could not load questions</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      );
    }
    return <p>No Questions</p>;
  }

  return (
    <>
      {questions.map((question) => (
        <HomeQuestionCard key={question?.id} question={question} />
      ))}

      {hasNextPage && (
        <div ref={observerRef} className="py-2xl text-center">
          {isFetching ? (
            <div className="flex items-center justify-center gap-xs">
              <div className="size-xl animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
              <span>Loading more questions...</span>
            </div>
          ) : isFetchNextPageError ? (
            <div className="flex flex-col items-center gap-sm">
              <p>Could not load more questions</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => fetchNextPage()}
              >
                Try again
              </Button>
            </div>
          ) : (
            <div className="h-2xl" />
          )}
        </div>
      )}

      {!hasNextPage && questions.length > 0 && (
        <div className="py-2xl text-center text-muted-foreground">
          No more questions to load
        </div>
      )}

      <QuestionDeleteModal />
    </>
  );
}
