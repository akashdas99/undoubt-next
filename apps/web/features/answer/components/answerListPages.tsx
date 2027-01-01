"use client";

import { useInfiniteScroll } from "@/shared/hooks/useInfiniteScroll";
import { useAnswersInfinite } from "@/features/answer/hooks/useAnswersInfinite";
import { type AnswerListItem } from "@/features/answer/types";
import { Button } from "@workspace/ui/components/button";
import { Loader2 } from "lucide-react";
import AnswerCard from "./answerCard";

function toAnswerCard(answer: AnswerListItem) {
  return {
    ...answer,
    createdAt: new Date(answer.createdAt),
    updatedAt: new Date(answer.updatedAt),
  };
}

export default function AnswerListPages({ slug }: { slug: string }) {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useAnswersInfinite(slug);

  const answers = data?.pages.flatMap((page) => page.data) ?? [];

  const observerRef = useInfiniteScroll(
    hasNextPage && !isFetching && !isFetchNextPageError,
    fetchNextPage
  );

  if (answers.length === 0 && !isLoading && !hasNextPage) {
    if (isError) {
      return (
        <div className="flex flex-col items-start gap-sm">
          <p>Could not load answers</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      );
    }
    return <p>No Answer</p>;
  }

  return (
    <>
      <div className="flex flex-col gap-md">
        {answers.map((answer) => (
          <AnswerCard key={answer.id} answer={toAnswerCard(answer)} />
        ))}
      </div>
      {hasNextPage ? (
        <div ref={observerRef} className="py-2xl text-center">
          {isFetching ? (
            <div className="flex items-center justify-center gap-xs">
              <Loader2 className="animate-spin" />
              <span>Loading more answers...</span>
            </div>
          ) : isFetchNextPageError ? (
            <div className="flex flex-col items-center gap-sm">
              <p>Could not load more answers</p>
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
      ) : null}
    </>
  );
}
