import { questionTags } from "@/features/question/api/questionTags";
import { getQuestionContent } from "@/features/question/api/questionApi";
import { ApiError, httpStatus } from "@/shared/api/request";
import { Card, CardContent } from "@workspace/ui/components/card";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import TextEditorContent from "@workspace/ui/components/textEditorContent";
import { QuestionCardHeader } from "./questionCardHeader";

export default async function QuestionDetailCard({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  "use cache";
  cacheTag(questionTags.content(slug));
  cacheLife("days");

  const question = await getQuestionContent(slug).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === httpStatus.notFound)
      notFound();
    throw error;
  });

  return (
    <Card size="sm" className="relative">
      <QuestionCardHeader question={question} />
      <CardContent>
        <div className="space-y-xs">
          <div className="text-lg leading-tight font-semibold">
            {question.title}
          </div>
          {question.description && (
            <TextEditorContent
              content={question.description}
              className="text-sm leading-5 text-muted-foreground"
            />
          )}
        </div>
      </CardContent>
      {children}
    </Card>
  );
}
