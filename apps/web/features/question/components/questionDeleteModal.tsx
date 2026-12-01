"use client";

import { deleteQuestion } from "@/features/question/api/questionApi";
import { parseFormErrors } from "@/shared/lib/parseFormErrors";
import { useUpdateQuestionCache } from "@/features/question/hooks/useUpdateQuestionCache";
import { useUIStoreSelector } from "@/features/question/store/useUIStore";
import { ConfirmationModal } from "@workspace/ui/components/confirmationModal";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

type QuestionDeleteModalProps = {
  redirectOnDelete?: boolean;
};

export default function QuestionDeleteModal({
  redirectOnDelete = false,
}: QuestionDeleteModalProps) {
  const { removeQuestion } = useUpdateQuestionCache();
  const { deleteModal, closeDeleteModal } = useUIStoreSelector(
    "deleteModal",
    "closeDeleteModal"
  );
  const router = useRouter();

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: deleteQuestion,
    onSuccess: (_, questionId) => {
      removeQuestion(questionId);
      closeDeleteModal();

      if (redirectOnDelete) {
        router.push("/");
      }
      router.refresh();
    },
  });
  const errors = error ? parseFormErrors(error) : undefined;

  return (
    <ConfirmationModal
      open={deleteModal.isOpen}
      onOpenChange={(open) => {
        if (open) return;
        reset();
        closeDeleteModal();
      }}
      onConfirm={() => {
        if (deleteModal.questionId) mutate(deleteModal.questionId);
      }}
      title="Delete Question?"
      description="This action cannot be undone. This will permanently delete your question and all its answers."
      confirmText="Delete"
      cancelText="Cancel"
      isLoading={isPending}
      error={errors?.id?.message ?? errors?.root?.message}
    />
  );
}
