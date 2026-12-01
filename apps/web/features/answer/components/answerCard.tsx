"use client";

import { deleteAnswer } from "@/features/answer/api/answerApi";
import { parseFormErrors } from "@/shared/lib/parseFormErrors";
import { formatShortDate } from "@/shared/lib/date";
import { useProfile } from "@/features/user/hooks/useProfile";

import {
  useAdjustAnswersCount,
  useRemoveCachedAnswer,
} from "@/features/answer/hooks/useAnswerCache";
import { type Answer } from "@/features/answer/types";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { CalendarDays } from "lucide-react";
import { useParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import TextEditorContent from "@workspace/ui/components/textEditorContent";
import UserImage from "@/shared/components/userImage";
import DeleteAnswerModal from "./deleteAnswerModal";
import EditAnswerModal from "./editAnswerModal";

export default function AnswerCard({
  answer,
}: {
  answer: Answer & {
    author: {
      name: string;
      profilePicture: string | null;
    };
  };
}) {
  const { data: user, isLoading } = useProfile();
  const { slug } = useParams<{ slug: string }>();
  const removeCachedAnswer = useRemoveCachedAnswer(slug);
  const adjustAnswersCount = useAdjustAnswersCount(slug);
  const isAuthor = !isLoading && answer?.authorId === user?.id;
  const { mutate, isPending, error } = useMutation({
    mutationFn: () => deleteAnswer(answer.id),
    onSuccess: async () => {
      await removeCachedAnswer(answer.id);
      adjustAnswersCount(-1);
    },
  });

  return (
    <div className="flex flex-col gap-xs border-t-2 border-solid border-foreground/20 pt-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-xs">
          <UserImage user={answer?.author} className="w-2xl" />
          <div className="font-sans font-medium">{answer?.author?.name}</div>
          <div className="flex items-center gap-xxs text-xs opacity-50">
            <CalendarDays className="w-sm" />
            {formatShortDate(answer?.createdAt)}
          </div>
        </div>
        {isAuthor && (
          <div className="flex items-center gap-xs">
            <EditAnswerModal answer={answer} />

            <DeleteAnswerModal
              error={
                error
                  ? (parseFormErrors(error).root?.message ??
                    "Something went wrong")
                  : ""
              }
              isDeleting={isPending}
              onDeleteAction={() => mutate()}
            />
          </div>
        )}
      </div>
      {answer?.description && (
        <TextEditorContent content={answer?.description} />
      )}
    </div>
  );
}

export const AnswerCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-xs border-t-2 border-solid border-foreground/20 pt-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-xs">
          <Skeleton className="size-2xl rounded-full" />
          <Skeleton className="h-xl w-3xl" />
          <div className="flex items-center gap-xxs text-xs opacity-50">
            <CalendarDays className="w-sm" />
            <Skeleton className="h-md w-3xl" />
          </div>
        </div>
      </div>
      <Skeleton className="h-xl w-full" />
      <Skeleton className="h-xl w-full" />
      <Skeleton className="h-xl w-full" />
    </div>
  );
};
