import { cn } from "@workspace/ui/lib/utils";
import { Question } from "@/features/question/types";
import { CardFooter } from "@workspace/ui/components/card";
import { MessageSquare } from "lucide-react";
import QuestionShareButton from "./questionShareButton";

type QuestionCardFooterQuestion = Pick<Question, "answersCount" | "slug"> &
  Partial<Pick<Question, "title">>;

export function AnswersLabel({ count }: { count: number }) {
  return (
    <div
      className={cn(
        "flex items-center gap-xs font-medium",
        count > 0 ? "text-foreground" : "text-muted-foreground"
      )}
    >
      <MessageSquare size={16} />
      <span>
        {count > 0
          ? `${count} ${count === 1 ? "Answer" : "Answers"}`
          : "No answers yet"}
      </span>
    </div>
  );
}

export function QuestionCardFooter({
  question,
  showShare = false,
  renderVote,
  renderAnswers,
}: {
  question: QuestionCardFooterQuestion;
  showShare?: boolean;
  renderVote: () => React.ReactNode;
  renderAnswers?: () => React.ReactNode;
}) {
  return (
    <CardFooter className="justify-between text-xs">
      <div className="flex items-center gap-md">
        {renderAnswers ? (
          renderAnswers()
        ) : (
          <AnswersLabel count={question.answersCount ?? 0} />
        )}
        {showShare && question.title && (
          <QuestionShareButton slug={question.slug} title={question.title} />
        )}
      </div>
      <div className="relative z-10">{renderVote()}</div>
    </CardFooter>
  );
}
