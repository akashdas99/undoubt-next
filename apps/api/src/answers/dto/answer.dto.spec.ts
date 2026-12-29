import { CommentDto, ListAnswersQueryDto } from './answer.dto.js';

describe('ListAnswersQueryDto', () => {
  it('defaults limit to 50 and rejects values above 100', () => {
    expect(ListAnswersQueryDto.schema.parse({}).limit).toBe(50);
    expect(ListAnswersQueryDto.schema.safeParse({ limit: 100 }).success).toBe(
      true,
    );
    expect(ListAnswersQueryDto.schema.safeParse({ limit: 101 }).success).toBe(
      false,
    );
    expect(ListAnswersQueryDto.schema.safeParse({ limit: 0 }).success).toBe(
      false,
    );
  });

  it('defaults sort to newest and rejects an unknown sort', () => {
    expect(ListAnswersQueryDto.schema.parse({}).sort).toBe('newest');
    expect(
      ListAnswersQueryDto.schema.safeParse({ sort: 'loudest' }).success,
    ).toBe(false);
  });

  it('parses mine as a boolean', () => {
    expect(ListAnswersQueryDto.schema.parse({ mine: 'true' }).mine).toBe(true);
    expect(ListAnswersQueryDto.schema.parse({ mine: 'false' }).mine).toBe(
      false,
    );
  });
});

describe('CommentDto', () => {
  it('trims and rejects a blank comment', () => {
    expect(CommentDto.schema.parse({ description: '  hi  ' }).description).toBe(
      'hi',
    );
    expect(CommentDto.schema.safeParse({ description: '   ' }).success).toBe(
      false,
    );
  });
});
