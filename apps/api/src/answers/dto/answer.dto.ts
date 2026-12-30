import { booleanQuery } from '@workspace/validations/query';
import { AnswerSchema, ANSWER_SORTS, CommentSchema } from '@workspace/validations/answer';
import { VoteBodySchema } from '@workspace/validations/question';
import { z } from '@workspace/validations/zod';
import { createZodDto } from 'nestjs-zod';

export class AnswerDto extends createZodDto(AnswerSchema) {}
export class CommentDto extends createZodDto(CommentSchema) {}
export class VoteBodyDto extends createZodDto(VoteBodySchema) {}

export class ListAnswersQueryDto extends createZodDto(
  z.object({
    cursor: z.string().optional(),
    limit: z.coerce.number().int().positive().max(100).default(50),
    sort: z.enum(ANSWER_SORTS).default('newest'),
    mine: booleanQuery.optional(),
  }),
) {}

export class ListCommentsQueryDto extends createZodDto(
  z.object({
    cursor: z.string().optional(),
    limit: z.coerce.number().int().positive().max(100).default(50),
  }),
) {}
