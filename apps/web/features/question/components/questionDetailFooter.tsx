import { httpMethod } from "@/lib/api/request";
import { serverReq } from "@/lib/api/with-session";
import { questionEndpoints } from "@/features/question/api/endpoints";
import type { QuestionStats } from "@/features/question/types";
import { CardFooter } from "@workspace/ui/components/card";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { notFound } from "next/navigation";
import AnswersCount from "./answersCount";
import { QuestionCardFooter } from "./questionCardFooter";
import HydratedQuestionVote from "./hydratedQuestionVote";

export function QuestionDetailFooterSkeleton() {
  return (
    <CardFooter className="justify-between">
      <Skeleton className="h-md w-3xl" />
      <Skeleton className="h-xl w-3xl rounded-full" />
    </CardFooter>
  );
}

export default async function QuestionDetailFooter({ slug }: { slug: string }) {
  const { response: stats, status } = await serverReq<QuestionStats>(
    questionEndpoints.stats(slug),
    { method: httpMethod.get }
  );
  if (!stats) {
    if (status === 404) notFound();
    throw new Error("Could not load question stats");
  }

  const vote = {
    id: stats.id,
    slug,
    likes: stats.likes ?? 0,
    dislikes: stats.dislikes ?? 0,
    userVote: stats.userVote,
  };

  return (
    <QuestionCardFooter
      question={{ answersCount: stats.answersCount ?? 0, slug }}
      renderVote={() => <HydratedQuestionVote question={vote} />}
      renderAnswers={() => (
        <AnswersCount slug={slug} initialCount={stats.answersCount ?? 0} />
      )}
    />
  );
}
