import { apiRequest, httpMethod } from "@/shared/api/request";
import { answerEndpoints } from "@/features/answer/api/endpoints";
import type { Answer, AnswerListPage } from "@/features/answer/types";

export const fetchAnswerPage = (slug: string, cursor: string | null) =>
  apiRequest<AnswerListPage>(answerEndpoints.list(slug), {
    method: httpMethod.get,
    searchParams: { cursor: cursor ?? undefined },
  });

export const createAnswer = (slug: string, body: unknown) =>
  apiRequest<Answer>(answerEndpoints.create(slug), {
    method: httpMethod.post,
    body,
  });

export const updateAnswer = (id: string, body: unknown) =>
  apiRequest<Answer>(answerEndpoints.update(id), {
    method: httpMethod.patch,
    body,
  });

export const deleteAnswer = (id: string) =>
  apiRequest(answerEndpoints.delete(id), { method: httpMethod.delete });
