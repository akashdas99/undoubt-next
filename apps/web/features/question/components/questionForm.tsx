"use client";

import { setFormErrors } from "@/shared/lib/setFormErrors";
import { useMutation } from "@tanstack/react-query";
import {
  createQuestion,
  updateQuestionById,
} from "@/features/question/api/questionApi";
import { FormInput } from "@workspace/ui/components/formFields";
import { FormEditor } from "@/shared/components/formEditor";
import { useUpdateQuestionCache } from "@/features/question/hooks/useUpdateQuestionCache";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@workspace/ui/components/button";
import { ConfirmationModal } from "@workspace/ui/components/confirmationModal";
import { FieldError, FieldGroup } from "@workspace/ui/components/field";
import { Skeleton } from "@workspace/ui/components/skeleton";
import {
  EditQuestionSchema,
  EditQuestionType,
  QuestionSchema,
  QuestionType,
} from "@workspace/validations/question";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

type EditableQuestion = {
  id: string;
  title: string;
  description: string;
  slug: string;
};

export default function QuestionForm({
  question,
}: {
  question?: EditableQuestion;
}) {
  const router = useRouter();
  const { updateQuestion } = useUpdateQuestionCache();
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const shouldResetRef = useRef(false);
  const questionHref = question ? `/question/${question.slug}` : "/";

  const questionValues = question && {
    id: question.id,
    title: question.title,
    description: question.description || "",
  };

  const form = useForm<QuestionType | EditQuestionType>({
    resolver: zodResolver(question ? EditQuestionSchema : QuestionSchema),
    defaultValues: questionValues ?? { title: "", description: "" },
    values: questionValues,
    resetOptions: { keepDirtyValues: true },
  });
  const { isDirty } = form.formState;

  const { mutate, isPending } = useMutation({
    mutationFn: (data: QuestionType | EditQuestionType) =>
      question ? updateQuestionById(question.id, data) : createQuestion(data),
    onSuccess: (_, data) => {
      if (!question) {
        form.reset({ title: "", description: "" });
        router.replace("/");
        router.refresh();
        return;
      }
      updateQuestion(question.id, {
        title: data.title,
        description: data.description ?? "",
      });
      shouldResetRef.current = true;
      router.replace(questionHref);
      router.refresh();
    },
    onError: (error) => setFormErrors(error, form.setError),
  });

  useLayoutEffect(
    () => () => {
      setIsDiscardOpen(false);
      if (shouldResetRef.current) {
        shouldResetRef.current = false;
        form.reset(form.getValues());
      }
    },
    [form]
  );

  useEffect(() => {
    if (!isDirty) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) =>
      event.preventDefault();
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [isDirty]);

  const leave = () => {
    setIsDiscardOpen(false);
    form.reset();
    router.replace(questionHref);
  };

  const onCancel = () => {
    if (isDirty) setIsDiscardOpen(true);
    else leave();
  };

  return (
    <div className="mx-auto my-xl w-full max-w-content px-xl">
      <div className="bordered-card p-2xl">
        <h1 className="mb-xs font-display text-display">
          {question ? "Edit Question" : "Add Question"}
        </h1>
        <form
          id="question-form"
          onSubmit={form.handleSubmit((data) => mutate(data))}
        >
          <FieldGroup>
            <FormInput
              control={form.control}
              name="title"
              label="Title"
              placeholder="Please enter a title for your question"
            />
            <FormEditor
              control={form.control}
              name="description"
              label="Description"
            />
          </FieldGroup>
          <FieldError errors={[form.formState.errors.root]} />
          <div className="mt-xs flex flex-col flex-wrap gap-x-xs sm:flex-row">
            <Button type="submit" className="mt-sm" loading={isPending}>
              {question ? "Save Changes" : "Add Question"}
            </Button>
            {question && (
              <Button
                type="button"
                variant="outline"
                className="mt-sm"
                onClick={onCancel}
                disabled={isPending}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>
      {question && (
        <ConfirmationModal
          open={isDiscardOpen}
          onOpenChange={setIsDiscardOpen}
          onConfirm={leave}
          title="Discard changes?"
          description="Your edits to this question will be lost."
          confirmText="Discard"
          cancelText="Keep editing"
        />
      )}
    </div>
  );
}

export function QuestionFormSkeleton() {
  return (
    <div className="mx-auto my-xl w-full max-w-content px-xl">
      <div className="bordered-card space-y-md p-2xl">
        <Skeleton className="h-2xl w-1/3" />
        <Skeleton className="h-xl w-full" />
        <Skeleton className="h-3xl w-full" />
        <Skeleton className="h-xl w-1/4" />
      </div>
    </div>
  );
}
