import { apiRequest, httpMethod, type ApiRequest } from "@/shared/api/request";
import { answerEndpoints } from "@/features/answer/api/endpoints";
import type { Answer, AnswerListPage } from "@/features/answer/types";

export async function fetchAnswerPage(
  slug: string,
  cursor: string | null,
  request: ApiRequest = apiRequest
): Promise<AnswerListPage> {
  const { response, error } = await request<AnswerListPage>(
    answerEndpoints.list(slug),
    {
      method: httpMethod.get,
      searchParams: { cursor: cursor ?? undefined },
    }
  );
  if (error) {
    throw error;
  }
  if (!response?.data) {
    throw new Error("Could not load answers");
  }
  return response;
}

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
