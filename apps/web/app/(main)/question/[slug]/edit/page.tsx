import QuestionForm from "@/features/question/components/questionForm";
import { httpMethod } from "@/lib/api/request";
import { serverReq } from "@/lib/api/with-session";
import { questionEndpoints } from "@/lib/domain/endpoints";
import type { Question } from "@/features/question/questions";
import { getSession } from "@/lib/auth/session";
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

  const { response: question, status } = await serverReq<Question>(
    questionEndpoints.bySlug(slug),
    { method: httpMethod.get }
  );
  if (!question) {
    if (status === 404) notFound();
    throw new Error("Could not load question");
  }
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
