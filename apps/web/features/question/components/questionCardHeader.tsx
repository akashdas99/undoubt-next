import {
  formatCreatedAt,
  formatExactDateTime,
  toDateTimeAttribute,
} from "@/shared/lib/date";
import { Question } from "@/features/question/types";
import { CardHeader } from "@workspace/ui/components/card";
import UserImage from "@/shared/components/userImage";
import QuestionCardActions from "./questionCardActions";

type QuestionCardHeaderQuestion = Pick<
  Question,
  "id" | "authorId" | "slug" | "author" | "createdAt"
>;

export function QuestionCardHeader({
  question,
}: {
  question: QuestionCardHeaderQuestion;
}) {
  return (
    <CardHeader className="justify-between">
      <div className="flex items-center gap-xs">
        <UserImage user={question.author} className="border border-border" />
        <span className="font-sans text-xs font-medium">
          {question.author?.name}
        </span>
        <span className="text-xs font-normal text-muted-foreground">·</span>
        <time
          dateTime={toDateTimeAttribute(question.createdAt)}
          title={formatExactDateTime(question.createdAt)}
          suppressHydrationWarning
          className="text-xs font-normal text-muted-foreground"
        >
          {formatCreatedAt(question.createdAt)}
        </time>
      </div>
      <QuestionCardActions question={question} />
    </CardHeader>
  );
}
