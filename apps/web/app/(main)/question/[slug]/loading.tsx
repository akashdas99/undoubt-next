import AddAnswer from "@/features/answer/components/addAnswer";
import { AnswerListSkeleton } from "@/features/answer/components/answerListSkeleton";
import { QuestionCardSkeleton } from "@/features/question/components/questionCardSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto my-xl w-full max-w-content px-xl">
      <div className="flex flex-col gap-md">
        <QuestionCardSkeleton detail />
        <AddAnswer />
        <div className="bordered-card p-md">
          <div className="active-neo section-heading mb-xs font-display text-title">
            Recent Answers
          </div>
          <AnswerListSkeleton />
        </div>
      </div>
    </div>
  );
}
