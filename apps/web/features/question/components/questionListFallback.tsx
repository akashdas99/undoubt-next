import { QUESTION_SKELETON_COUNT } from "@/shared/config/constants";
import { QuestionCardSkeleton } from "./questionCardSkeleton";

export default function QuestionListFallback() {
  return (
    <div className="flex flex-col gap-lg">
      {Array.from({ length: QUESTION_SKELETON_COUNT }).map((_, i) => (
        <QuestionCardSkeleton key={i} />
      ))}
    </div>
  );
}
