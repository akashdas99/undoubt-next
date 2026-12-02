"use client";
import { setFormErrors } from "@/shared/lib/setFormErrors";
import { useMutation } from "@tanstack/react-query";
import { createAnswer, updateAnswer } from "@/features/answer/api/answerApi";
import { FieldError, FieldGroup } from "@workspace/ui/components/field";

import {
  useAdjustAnswersCount,
  useUpsertCachedAnswer,
} from "@/features/answer/hooks/useAnswerCache";
import { type Answer, type AnswerListItem } from "@/features/answer/types";
import { useProfile } from "@/features/user/hooks/useProfile";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnswerSchema, AnswerType } from "@workspace/validations/answer";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@workspace/ui/components/button";
import { FormEditor } from "@/shared/components/formEditor";

export default function AnswerForm({
  closeAnswerFormAction,
  answer,
}: {
  closeAnswerFormAction: () => void;
  answer?: AnswerListItem;
}) {
  const params = useParams<{ slug: string }>();
  const { data: user } = useProfile();
  const upsertCachedAnswer = useUpsertCachedAnswer(params?.slug ?? "");
  const adjustAnswersCount = useAdjustAnswersCount(params?.slug ?? "");
  const form = useForm<AnswerType>({
    resolver: zodResolver(AnswerSchema),
    defaultValues: {
      description: answer?.description || "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (userData: AnswerType) =>
      answer
        ? updateAnswer(answer.id, userData)
        : createAnswer(params?.slug ?? "", userData),
    onSuccess: async (response) => {
      const author = answer?.author ?? user;
      if (author) {
        await upsertCachedAnswer({
          ...(response as Answer),
          author: {
            name: author.name,
            profilePicture: author.profilePicture,
          },
        });
      }
      if (!answer) adjustAnswersCount(1);
      closeAnswerFormAction();
    },
    onError: (error) => setFormErrors(error, form.setError),
  });

  const onSubmit = (userData: AnswerType) => {
    if (!params?.slug) return;
    mutate(userData);
  };

  const onClose = () => {
    closeAnswerFormAction();
    form.reset();
  };

  return (
    <form
      id={answer ? `answer-form-${answer.id}` : "answer-form"}
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <FieldGroup>
        <FormEditor
          control={form.control}
          name="description"
          label="Description"
        />
      </FieldGroup>
      <FieldError errors={[form.formState.errors.root]} />
      <div className="mt-xs flex flex-col flex-wrap gap-x-xs sm:flex-row">
        <Button type="submit" className="mt-sm" loading={isPending}>
          {answer ? "Save" : "Submit"}
        </Button>
        <Button
          type="button"
          onClick={onClose}
          className="mt-sm"
          variant={"outline"}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
