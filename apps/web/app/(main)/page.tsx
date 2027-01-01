import TopContributorsList from "@/features/user/components/topContributorsList";
import TopContributorsSheet from "@/features/user/components/topContributorsSheet";
import QuestionList from "@/features/question/components/questionList";
import QuestionListFallback from "@/features/question/components/questionListFallback";
import { Suspense } from "react";

export default function Home() {
  return (
    <div className="flex w-full justify-center gap-xl py-md">
      <div className="w-full max-w-content px-md">
        <div className="mb-md flex flex-wrap items-center justify-between gap-sm">
          <h1 className="font-display text-display">Recent Questions</h1>
          <TopContributorsSheet />
        </div>
        <div className="flex flex-col gap-lg">
          <Suspense fallback={<QuestionListFallback />}>
            <QuestionList />
          </Suspense>
        </div>
      </div>
      <TopContributorsList />
    </div>
  );
}
