import getQueryClient from "@/shared/lib/getQueryClient";
import { answersInfiniteOptions } from "@/features/answer/api/answerQueries";
import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import { connection } from "next/server";
import AnswerListPages from "./answerListPages";

export default async function AnswerList({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug = "" } = await params;
  // The catch below swallows errors, so the prerender bailout must happen outside it.
  await connection();
  const queryClient = getQueryClient();

  await queryClient.infiniteQuery(answersInfiniteOptions(slug)).catch(noop);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AnswerListPages slug={slug} />
    </HydrationBoundary>
  );
}
