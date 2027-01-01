import getQueryClient from "@/shared/lib/getQueryClient";
import { questionListOptions } from "@/features/question/api/questionQueries";
import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import { sessionCookie } from "@/shared/api/sessionCookie";
import { cacheLife } from "next/cache";
import InfiniteQuestionList from "./infiniteQuestionList";

const QuestionList: React.FC = async () => {
  "use cache: private";
  cacheLife({ stale: Infinity });

  const queryClient = getQueryClient();
  await queryClient
    .infiniteQuery(questionListOptions(await sessionCookie()))
    .catch(noop);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InfiniteQuestionList />
    </HydrationBoundary>
  );
};

export default QuestionList;
