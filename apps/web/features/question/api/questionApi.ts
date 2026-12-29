import { type VoteType } from "@/features/question/types";
import {
  apiRequest,
  httpMethod,
  type ApiRequestInit,
} from "@/shared/api/request";
import { questionEndpoints } from "@/features/question/api/endpoints";
import type {
  PaginatedResponse,
  Question,
  QuestionContent,
  QuestionStats,
} from "@/features/question/types";

export const fetchQuestionPage = (
  searchParams: ApiRequestInit["searchParams"],
  cookie?: string
) =>
  apiRequest<PaginatedResponse>(questionEndpoints.list, {
    method: httpMethod.get,
    searchParams,
    cookie,
  });

export const getQuestionSlugs = () =>
  apiRequest<{ slug: string }[]>(questionEndpoints.slugs, {
    method: httpMethod.get,
  });

export const getQuestion = (slug: string, cookie?: string) =>
  apiRequest<Question>(questionEndpoints.bySlug(slug), {
    method: httpMethod.get,
    cookie,
  });

export const getQuestionContent = (slug: string) =>
  apiRequest<QuestionContent>(questionEndpoints.content(slug), {
    method: httpMethod.get,
  });

export const getQuestionStats = (slug: string, cookie?: string) =>
  apiRequest<QuestionStats>(questionEndpoints.stats(slug), {
    method: httpMethod.get,
    cookie,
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

export const voteQuestion = (id: string, vote: VoteType | null) =>
  vote === null
    ? apiRequest(questionEndpoints.vote(id), { method: httpMethod.delete })
    : apiRequest(questionEndpoints.vote(id), {
        method: httpMethod.put,
        body: { vote },
      });
