import { getQuestionStats } from "@/features/question/api/questionApi";
import { sessionCookie } from "@/shared/api/sessionCookie";
import { ApiError, httpStatus } from "@/shared/api/request";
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
  const stats = await getQuestionStats(slug, await sessionCookie()).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === httpStatus.notFound)
      notFound();
    throw error;
  });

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
