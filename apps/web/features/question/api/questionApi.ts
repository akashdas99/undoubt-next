import {
  apiRequest,
  httpMethod,
  type ApiRequestInit,
} from "@/shared/api/request";
import { privateReq } from "#transport";
import { questionEndpoints } from "@/features/question/api/endpoints";
import type {
  PaginatedResponse,
  Question,
  QuestionContent,
  QuestionStats,
} from "@/features/question/types";

export const fetchQuestionPage = (
  searchParams: ApiRequestInit["searchParams"]
) =>
  privateReq<PaginatedResponse>(questionEndpoints.list, {
    method: httpMethod.get,
    searchParams,
  });

export const getQuestionSlugs = () =>
  apiRequest<{ slug: string }[]>(questionEndpoints.slugs, {
    method: httpMethod.get,
  });

export const getQuestion = (slug: string) =>
  privateReq<Question>(questionEndpoints.bySlug(slug), {
    method: httpMethod.get,
  });

export const getQuestionContent = (slug: string) =>
  apiRequest<QuestionContent>(questionEndpoints.content(slug), {
    method: httpMethod.get,
  });

export const getQuestionStats = (slug: string) =>
  privateReq<QuestionStats>(questionEndpoints.stats(slug), {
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
