import getQueryClient from "@/shared/lib/getQueryClient";
import { serverReq } from "@/shared/api/with-session";
import { questionListOptions } from "@/features/question/api/questionQueries";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import InfiniteQuestionList from "./infiniteQuestionList";

interface QuestionListProps {
  userId?: string | null;
}

const QuestionList: React.FC<QuestionListProps> = async ({ userId }) => {
  const queryClient = getQueryClient();

  await queryClient.prefetchInfiniteQuery(
    questionListOptions("", userId, serverReq)
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InfiniteQuestionList userId={userId} />
    </HydrationBoundary>
  );
};

export default QuestionList;
