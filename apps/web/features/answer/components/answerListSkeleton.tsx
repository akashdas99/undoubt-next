import { ANSWER_SKELETON_COUNT } from "@/shared/config/constants";
import { AnswerCardSkeleton } from "./answerCard";

export function AnswerListSkeleton() {
  return (
    <div className="flex flex-col gap-md">
      {Array.from({ length: ANSWER_SKELETON_COUNT }, (_, index) => (
        <AnswerCardSkeleton key={index} />
      ))}
    </div>
  );
}
