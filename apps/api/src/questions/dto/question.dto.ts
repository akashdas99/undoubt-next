import { booleanQuery } from '@workspace/validations/query';
import {
  EditQuestionSchema,
  QUESTION_SORTS,
  QuestionSchema,
  VoteBodySchema,
} from '@workspace/validations/question';
import { z } from '@workspace/validations/zod';
import { createZodDto } from 'nestjs-zod';

export class QuestionDto extends createZodDto(QuestionSchema) {}
export class EditQuestionDto extends createZodDto(
  EditQuestionSchema.omit({ id: true }),
) {}
export class VoteBodyDto extends createZodDto(VoteBodySchema) {}

export class ListQuestionsQueryDto extends createZodDto(
  z.object({
    keyword: z.string().optional().default(''),
    cursor: z.string().optional(),
    limit: z.coerce.number().int().positive().max(100).default(10),
    sort: z.enum(QUESTION_SORTS).default('newest'),
    categories: z
      .string()
      .optional()
      .transform((value) =>
        (value ?? '')
          .split(',')
          .map((name) => name.trim())
          .filter(Boolean),
      ),
    answered: booleanQuery.optional(),
    accepted: booleanQuery.optional(),
    mine: booleanQuery.optional(),
  }),
) {}
