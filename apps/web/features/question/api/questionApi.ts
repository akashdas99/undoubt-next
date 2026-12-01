import {
  apiRequest,
  httpMethod,
  type ApiRequest,
  type ApiRequestInit,
} from "@/shared/api/request";
import { questionEndpoints } from "@/features/question/api/endpoints";
import type {
  PaginatedResponse,
  Question,
  QuestionContent,
  QuestionStats,
} from "@/features/question/types";

export async function fetchQuestionPage(
  searchParams: ApiRequestInit["searchParams"],
  request: ApiRequest = apiRequest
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

export const getQuestionSlugs = (request: ApiRequest = apiRequest) =>
  request<{ slug: string }[]>(questionEndpoints.slugs, {
    method: httpMethod.get,
  });

export const getQuestion = (slug: string, request: ApiRequest = apiRequest) =>
  request<Question>(questionEndpoints.bySlug(slug), { method: httpMethod.get });

export const getQuestionContent = (
  slug: string,
  request: ApiRequest = apiRequest
) =>
  request<QuestionContent>(questionEndpoints.content(slug), {
    method: httpMethod.get,
  });

export const getQuestionStats = (
  slug: string,
  request: ApiRequest = apiRequest
) =>
  request<QuestionStats>(questionEndpoints.stats(slug), {
    method: httpMethod.get,
  });

export const createQuestion = (body: unknown) =>
  apiRequest(questionEndpoints.create, { method: httpMethod.post, body });

export const updateQuestionById = (id: string, body: unknown) =>
  apiRequest(questionEndpoints.update(id), {
    method: httpMethod.patch,
    body,
  });

export const deleteQuestion = (id: string) =>
  apiRequest(questionEndpoints.delete(id), { method: httpMethod.delete });

export const voteQuestion = (
  id: string,
  voteType: "like" | "dislike" | "remove"
) =>
  apiRequest(questionEndpoints.vote(id), {
    method: httpMethod.post,
    body: { voteType },
  });
