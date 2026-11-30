import { httpMethod, type ApiRequest } from "@/lib/api/request";
import { answerEndpoints } from "@/features/answer/api/endpoints";
import { type AnswerListPage } from "@/features/answer/types";

export async function fetchAnswerPage(
  request: ApiRequest,
  slug: string,
  cursor: string | null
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
