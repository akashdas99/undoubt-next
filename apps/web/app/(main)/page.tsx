import TopContributorsList from "@/features/user/components/topContributorsList";
import ContributorsFallback from "@/features/user/components/contributorsFallback";
import QuestionList from "@/features/question/components/questionList";
import QuestionListFallback from "@/features/question/components/questionListFallback";
import { Suspense } from "react";

export default async function Home() {
  return (
    <div className="flex w-full justify-center gap-xl py-md">
      <div className="w-full max-w-content px-md">
        <div className="mb-md font-display text-display">Recent Questions</div>
        <Suspense fallback={<QuestionListFallback />}>
          <QuestionList />
        </Suspense>
      </div>
      <Suspense fallback={<ContributorsFallback />}>
        <TopContributorsList />
      </Suspense>
    </div>
  );
}
