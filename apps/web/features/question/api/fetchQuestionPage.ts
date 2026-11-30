import {
  httpMethod,
  type ApiMethod,
  type ApiRequestInit,
  type ApiResult,
} from "@/lib/api/request";
import { questionEndpoints } from "@/features/question/api/endpoints";
import { type PaginatedResponse } from "@/features/question/types";

type QuestionPageRequest = <T>(
  path: string,
  init: {
    method: ApiMethod;
    searchParams?: ApiRequestInit["searchParams"];
  }
) => Promise<ApiResult<T>>;

export async function fetchQuestionPage(
  request: QuestionPageRequest,
  searchParams: ApiRequestInit["searchParams"]
): Promise<PaginatedResponse> {
  const { response, error } = await request<PaginatedResponse>(
    questionEndpoints.list,
    { method: httpMethod.get, searchParams }
  );
  if (error) {
    throw error;
  }
  if (!response) {
    throw new Error("Could not load questions");
  }
  return response;
}
