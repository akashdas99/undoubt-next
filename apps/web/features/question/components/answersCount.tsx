"use client";

import { answersCountOptions } from "@/features/question/api/questionQueries";
import { useQuery } from "@tanstack/react-query";
import { AnswersLabel } from "./questionCardFooter";

export default function AnswersCount({
  slug,
  initialCount,
}: {
  slug: string;
  initialCount: number;
}) {
  const { data } = useQuery({
    ...answersCountOptions(slug),
    initialData: { answersCount: initialCount },
  });

  return <AnswersLabel count={data.answersCount} />;
}
