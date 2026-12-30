import type { ConfigService } from '@nestjs/config';
import type { Database } from '@workspace/db';
import { expect, it, vi } from 'vitest';
import { QuestionsService } from './questions.service.js';

vi.mock('../lib/revalidate-question.js', () => ({
  revalidateQuestion: vi.fn(),
}));

it('treats case variants of a category id as one category', async () => {
  const id = '0198c5a2-7b1e-7c3d-9e4f-abcdefabcdef';
  const insertValues = vi.fn().mockResolvedValue(undefined);
  const tx = {
    update: () => ({
      set: () => ({
        where: () => ({
          returning: () => Promise.resolve([{ id: 'q1', slug: 'slug' }]),
        }),
      }),
    }),
    delete: () => ({ where: () => Promise.resolve() }),
    select: () => ({
      from: () => ({ where: () => Promise.resolve([{ id }]) }),
    }),
    insert: () => ({ values: insertValues }),
  };
  const db = {
    transaction: (run: (t: typeof tx) => Promise<unknown>) => run(tx),
  };
  const service = new QuestionsService(
    db as unknown as Database,
    { getOrThrow: () => 'http://web.test' } as unknown as ConfigService,
  );

  await service.update(
    { id: 'u1', userName: 'ada' },
    {
      id: 'q1',
      title: 'A long enough title',
      categoryIds: [id, id.toUpperCase()],
    },
  );

  expect(insertValues).toHaveBeenCalledExactlyOnceWith([
    { questionId: 'q1', categoryId: id },
  ]);
});
