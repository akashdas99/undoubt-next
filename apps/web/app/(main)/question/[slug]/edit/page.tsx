import { getQuestion } from "@/features/question/api/questionApi";
import QuestionForm from "@/features/question/components/questionForm";
import { ApiError, httpStatus } from "@/shared/api/request";
import { getSession } from "@/features/auth/api/session";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Edit Question | Undoubt",
};

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const question = await getQuestion(slug).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === httpStatus.notFound)
      notFound();
    throw error;
  });
  if (question.authorId !== session.id) redirect(`/question/${slug}`);

  return (
    <QuestionForm
      question={{
        id: question.id,
        title: question.title,
        description: question.description,
        slug: question.slug,
      }}
    />
  );
}
