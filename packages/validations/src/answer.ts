import { z } from "zod";

export const AnswerSchema = z.object({
  description: z.string().min(10, {
    message: "Answer cannot be less than 10 characters",
  }),
});
export type AnswerType = z.infer<typeof AnswerSchema>;

export const CommentSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, { message: "Comment cannot be empty" })
    .max(1000, { message: "Comment cannot be more than 1000 characters" }),
});
export type CommentType = z.infer<typeof CommentSchema>;

export const ANSWER_SORTS = ["newest", "oldest", "top"] as const;
export type AnswerSort = (typeof ANSWER_SORTS)[number];
