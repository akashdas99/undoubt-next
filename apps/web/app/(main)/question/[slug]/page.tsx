import AddAnswer from "@/features/answer/components/addAnswer";
import AnswerList from "@/features/answer/components/answerList";
import { AnswerListSkeleton } from "@/features/answer/components/answerListSkeleton";
import { QuestionCardSkeleton } from "@/features/question/components/questionCardSkeleton";
import QuestionDeleteModal from "@/features/question/components/questionDeleteModal";
import QuestionSection from "@/features/question/components/questionSection";
import { apiRequest, httpMethod } from "@/lib/api/request";
import { serverReq } from "@/lib/api/with-session";
import { questionEndpoints } from "@/features/question/api/endpoints";
import type { Question } from "@/features/question/types";
import { Metadata } from "next";
import { Suspense } from "react";

export async function generateStaticParams() {
  const { response } = await apiRequest<{ slug: string }[]>(
    questionEndpoints.slugs,
    { method: httpMethod.get }
  );
  return (response ?? []).map((question) => ({ slug: question.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { response: question } = await serverReq<Question>(
    questionEndpoints.bySlug(slug),
    { method: httpMethod.get }
  );

  if (!question) {
    return {
      title: "Question Not Found | Undoubt",
      description: "The question you are looking for does not exist.",
    };
  }

  // Strip HTML tags from description for meta description
  const plainDescription = question.description
    .replace(/<[^>]*>/g, "")
    .substring(0, 160);

  return {
    title: `${question.title} | Undoubt`,
    description: plainDescription || question.title,
    openGraph: {
      title: question.title,
      description: plainDescription || question.title,
      type: "article",
      authors: [question.author.name],
    },
  };
}
export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto my-xl w-full max-w-content px-xl">
      <div className="flex flex-col gap-md">
        <Suspense fallback={<QuestionCardSkeleton />}>
          <QuestionSection params={params} />
        </Suspense>
        <QuestionDeleteModal redirectOnDelete />
        <AddAnswer />
        <div className="bordered-card p-md">
          <div className="active-neo section-heading mb-xs font-display text-title">
            Recent Answers
          </div>
          <Suspense fallback={<AnswerListSkeleton />}>
            <AnswerList params={params} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
