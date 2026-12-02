import getQueryClient from "@/shared/lib/getQueryClient";
import { questionListOptions } from "@/features/question/api/questionQueries";
import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import { connection } from "next/server";
import InfiniteQuestionList from "./infiniteQuestionList";

const QuestionList: React.FC = async () => {
  // The catch below swallows errors, so the prerender bailout must happen outside it.
  await connection();
  const queryClient = getQueryClient();

  await queryClient.infiniteQuery(questionListOptions()).catch(noop);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InfiniteQuestionList />
    </HydrationBoundary>
  );
};

export default QuestionList;
