import getQueryClient from "@/shared/lib/getQueryClient";
import { answersInfiniteOptions } from "@/features/answer/api/answerQueries";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import AnswerListPages from "./answerListPages";

export default async function AnswerList({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug = "" } = await params;
  const queryClient = getQueryClient();

  await queryClient.infiniteQuery(answersInfiniteOptions(slug));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AnswerListPages slug={slug} />
    </HydrationBoundary>
  );
}
