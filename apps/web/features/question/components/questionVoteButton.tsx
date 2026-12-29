"use client";

import { questionKeys } from "@/shared/cache/questionKeys";
import { userKeys } from "@/features/user/api/userKeys";
import { voteQuestion } from "@/features/question/api/questionApi";
import { isEmpty } from "@/shared/lib/utils";
import { enqueueQuestionVote } from "@/features/question/api/voteQueue";
import { readCachedUserVote } from "@/features/question/api/readCachedUserVote";
import { useQuestion } from "@/features/question/hooks/useQuestions";
import { useUpdateQuestionCache } from "@/features/question/hooks/useUpdateQuestionCache";
import { useProfile } from "@/features/user/hooks/useProfile";
import { type ProfileUser } from "@/features/user/types";
import { type VoteType } from "@/features/question/types";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

interface QuestionVoteButtonProps {
  questionId: string;
  likes: number;
  dislikes: number;
  userVote: VoteType | null;
  slug?: string;
}

function calculateVoteChanges(
  newVote: VoteType,
  currentVote: VoteType | null
) {
  const isRemoving = newVote === currentVote;
  const isAddingLike = newVote === "like" && !isRemoving;
  const isAddingDislike = newVote === "dislike" && !isRemoving;
  const hadLike = currentVote === "like";
  const hadDislike = currentVote === "dislike";

  return {
    userVote: isRemoving ? null : newVote,
    likesDelta: Number(isAddingLike) - Number(hadLike),
    dislikesDelta: Number(isAddingDislike) - Number(hadDislike),
  };
}

export default function QuestionVoteButton({
  questionId,
  likes,
  dislikes,
  userVote,
  slug,
}: QuestionVoteButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { updateQuestion } = useUpdateQuestionCache();
  const { data: user } = useProfile();
  const { data: question } = useQuestion(slug ?? "");
  const currentLikes = question ? question.likes : likes;
  const currentDislikes = question ? question.dislikes : dislikes;
  const currentVote = question ? question.userVote : userVote;

  const handleVote = (newVote: VoteType) => {
    if (isEmpty(user)) {
      router.push("/login");
      return;
    }

    const fallbackVote = currentVote;
    const viewerId = user?.id;
    enqueueQuestionVote(questionId, async () => {
      const current = queryClient.getQueryData<ProfileUser | null>(
        userKeys.profile()
      );
      if (current?.id !== viewerId) return;
      const detailKey = slug
        ? questionKeys.detail(slug)
        : questionKeys.details();
      await Promise.all([
        queryClient.cancelQueries({ queryKey: questionKeys.lists() }),
        queryClient.cancelQueries({
          queryKey: detailKey,
          predicate: (query) => {
            if (slug) return true;
            const data = query.state.data as { id?: string } | undefined;
            return data?.id === questionId;
          },
        }),
      ]);
      const cachedVote = readCachedUserVote(queryClient, questionId, slug);
      const previous = cachedVote === undefined ? fallbackVote : cachedVote;
      const changes = calculateVoteChanges(newVote, previous);
      updateQuestion(questionId, (cached) => ({
        likes: Math.max(0, cached.likes + changes.likesDelta),
        dislikes: Math.max(0, cached.dislikes + changes.dislikesDelta),
        userVote: changes.userVote,
      }));

      try {
        await voteQuestion(questionId, changes.userVote);
      } catch {
        updateQuestion(questionId, (cached) => ({
          likes: Math.max(0, cached.likes - changes.likesDelta),
          dislikes: Math.max(0, cached.dislikes - changes.dislikesDelta),
          userVote: previous,
        }));
      }
    });
  };

  return (
    <div className="flex items-center gap-xxs rounded-full border border-border/60 p-xxs">
      <VoteButton
        pressed={currentVote === "like"}
        icon={
          <ArrowBigUp
            size={18}
            fill={currentVote === "like" ? "var(--primary)" : "none"}
            stroke={currentVote === "like" ? "var(--primary)" : "currentColor"}
          />
        }
        count={currentLikes}
        onClick={() => handleVote("like")}
        label="Like question"
      />
      <VoteButton
        pressed={currentVote === "dislike"}
        icon={
          <ArrowBigDown
            size={18}
            fill={currentVote === "dislike" ? "var(--destructive)" : "none"}
            stroke={currentVote === "dislike" ? "var(--destructive)" : "currentColor"}
          />
        }
        count={currentDislikes}
        onClick={() => handleVote("dislike")}
        label="Dislike question"
      />
    </div>
  );
}

function VoteButton({
  icon,
  count,
  onClick,
  label,
  pressed,
}: {
  icon: React.ReactNode;
  count: number;
  onClick: () => void;
  label: string;
  pressed: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-xl min-w-xl cursor-pointer items-center gap-xxs rounded-full px-xs leading-none text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
      aria-label={label}
      aria-pressed={pressed}
    >
      {icon}
      <span className="font-semibold">{count}</span>
    </button>
  );
}
