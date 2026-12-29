import { z } from "zod";

export const MAX_CATEGORIES_PER_QUESTION = 5;

const categoryIdsSchema = z
  .array(z.string().uuid({ message: "Invalid category ID" }))
  .max(MAX_CATEGORIES_PER_QUESTION, {
    message: `A question can have at most ${MAX_CATEGORIES_PER_QUESTION} categories`,
  })
  .optional();

export const QuestionSchema = z.object({
  title: z.string().min(10, {
    message: "Title of the Question cannot be less than 10 characters",
  }),
  description: z.string().optional(),
  categoryIds: categoryIdsSchema,
});
export type QuestionType = z.infer<typeof QuestionSchema>;

export const EditQuestionSchema = z.object({
  id: z.string().uuid({
    message: "Invalid question ID",
  }),
  title: z.string().min(10, {
    message: "Title of the Question cannot be less than 10 characters",
  }),
  description: z.string().optional(),
  categoryIds: categoryIdsSchema,
});
export type EditQuestionType = z.infer<typeof EditQuestionSchema>;

export const DeleteQuestionSchema = z.object({
  id: z.string().uuid({
    message: "Invalid question ID",
  }),
});
export type DeleteQuestionType = z.infer<typeof DeleteQuestionSchema>;

export const VoteBodySchema = z.object({
  vote: z.enum(["like", "dislike"]),
});
export type VoteBodyType = z.infer<typeof VoteBodySchema>;

export const QUESTION_SORTS = [
  "newest",
  "oldest",
  "updated",
  "mostLiked",
  "mostAnswered",
] as const;
export type QuestionSort = (typeof QUESTION_SORTS)[number];
