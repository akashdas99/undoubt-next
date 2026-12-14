"use client";

import { Question } from "@/features/question/types";
import { Card, CardContent } from "@workspace/ui/components/card";
import Link from "next/link";
import React from "react";
import TextEditorContent from "@workspace/ui/components/textEditorContent";
import { QuestionCardFooter } from "./questionCardFooter";
import { QuestionCardHeader } from "./questionCardHeader";
import QuestionVoteButton from "./questionVoteButton";

function getFirstImage(html?: string) {
  return html?.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? null;
}

function HomeQuestionCard({ question }: { question: Question }) {
  const href = `/question/${question.slug}`;
  const thumbnail = getFirstImage(question.description);
  const excerpt = question.description?.replace(/<[^>]*>/g, "").trim();

  return (
    <Card size="sm">
      <QuestionCardHeader question={question} />
      <CardContent>
        <div className="flex items-start gap-md">
          <div className="min-w-0 flex-1 space-y-xs">
            <Link
              href={href}
              className="line-clamp-2 rounded-sm text-lg leading-tight font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {question.title}
            </Link>
            {excerpt && (
              <Link
                href={href}
                className="line-clamp-2 rounded-sm text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <TextEditorContent
                  content={question.description}
                  className="text-sm leading-5 [&_*]:mt-0 [&_*]:leading-5 [&_a]:pointer-events-none [&_a]:text-inherit [&_a]:no-underline [&_img]:hidden"
                />
              </Link>
            )}
          </div>
          {thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
              alt=""
              loading="lazy"
              className="size-4xl shrink-0 rounded-xl object-cover"
            />
          )}
        </div>
      </CardContent>
      <QuestionCardFooter
        question={question}
        showShare
        renderVote={() => (
          <QuestionVoteButton
            questionId={question.id}
            likes={question.likes ?? 0}
            dislikes={question.dislikes ?? 0}
            userVote={question.userVote}
          />
        )}
      />
    </Card>
  );
}

const MemoHomeQuestionCard = React.memo(HomeQuestionCard);

MemoHomeQuestionCard.displayName = "HomeQuestionCard";

export default MemoHomeQuestionCard;
