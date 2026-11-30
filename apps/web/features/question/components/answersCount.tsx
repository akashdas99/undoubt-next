"use client";

import { apiRequest, httpMethod } from "@/lib/api/request";
import { questionEndpoints } from "@/features/question/api/endpoints";
import { queryKeys } from "@/lib/queries/keys";
import type { QuestionStats } from "@/features/question/types";
import type { AnswersCountData } from "@/types/misc";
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
    queryKey: queryKeys.questions.stats(slug),
    queryFn: async (): Promise<AnswersCountData> => {
      const { response, error } = await apiRequest<QuestionStats>(
        questionEndpoints.stats(slug),
        { method: httpMethod.get }
      );
      if (error || !response) throw new Error("Could not load answers count");
      return { answersCount: response.answersCount };
    },
    initialData: { answersCount: initialCount },
  });

  return <AnswersLabel count={data.answersCount} />;
}
