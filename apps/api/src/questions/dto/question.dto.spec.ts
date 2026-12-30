import {
  EditQuestionDto,
  ListQuestionsQueryDto,
  QuestionDto,
} from './question.dto.js';

describe('EditQuestionDto', () => {
  it('accepts title and description without a body id', () => {
    expect(
      EditQuestionDto.schema.parse({
        title: 'A long enough title',
        description: 'body',
      }),
    ).toEqual({
      title: 'A long enough title',
      description: 'body',
    });
  });
});

describe('ListQuestionsQueryDto', () => {
  it('defaults limit to 10 and rejects values above 100', () => {
    expect(ListQuestionsQueryDto.schema.parse({}).limit).toBe(10);
    expect(ListQuestionsQueryDto.schema.safeParse({ limit: 100 }).success).toBe(
      true,
    );
    expect(ListQuestionsQueryDto.schema.safeParse({ limit: 101 }).success).toBe(
      false,
    );
    expect(ListQuestionsQueryDto.schema.safeParse({ limit: 0 }).success).toBe(
      false,
    );
  });
});

describe('ListQuestionsQueryDto filters', () => {
  it('splits categories into slugs and parses boolean filters', () => {
    const parsed = ListQuestionsQueryDto.schema.parse({
      categories: 'science, health,',
      answered: 'true',
      accepted: 'false',
    });
    expect(parsed.categories).toEqual(['science', 'health']);
    expect(parsed.answered).toBe(true);
    expect(parsed.accepted).toBe(false);
  });

  it('defaults sort to newest and rejects an unknown sort', () => {
    expect(ListQuestionsQueryDto.schema.parse({}).sort).toBe('newest');
    expect(
      ListQuestionsQueryDto.schema.safeParse({ sort: 'random' }).success,
    ).toBe(false);
  });
});

describe('QuestionDto categoryIds', () => {
  it('allows at most five categories', () => {
    const ids = Array.from({ length: 6 }, (_, i) =>
      `11111111-1111-4111-8111-11111111111${i}`,
    );
    expect(
      QuestionDto.schema.safeParse({
        title: 'A long enough title',
        categoryIds: ids,
      }).success,
    ).toBe(false);
  });
});
