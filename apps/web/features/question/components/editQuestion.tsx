"use client";

import { useQuestionForEdit } from "@/features/question/hooks/useQuestions";
import { useProfile } from "@/features/user/hooks/useProfile";
import { notFound, redirect, useParams } from "next/navigation";
import QuestionForm, { QuestionFormSkeleton } from "./questionForm";

export default function EditQuestion() {
  const { slug } = useParams<{ slug: string }>();
  const { data: question, isPending: questionPending } =
    useQuestionForEdit(slug);
  const { data: user, isPending: userPending } = useProfile(true);

  if (questionPending || userPending) return <QuestionFormSkeleton />;
  if (!user) redirect("/login");
  if (!question) notFound();
  if (question.authorId !== user.id) redirect(`/question/${slug}`);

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
