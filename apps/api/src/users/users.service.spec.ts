import { NotFoundException } from '@nestjs/common';
import type { Database } from '@workspace/db';
import { describe, expect, it, vi } from 'vitest';
import { UsersService } from './users.service.js';

const row = {
  id: 'id-1',
  name: 'Ada',
  userName: 'me',
  profilePicture: null,
  createdAt: new Date(0),
  email: 'ada@example.com',
  questionCount: 1,
  answerCount: 2,
};

function serviceReturning(rows: unknown[]) {
  const query = {
    from: vi.fn().mockReturnThis(),
    leftJoin: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(rows),
  };
  return new UsersService({ select: () => query } as unknown as Database);
}

describe('UsersService.byUserName', () => {
  it('includes the email for the profile owner', async () => {
    const user = await serviceReturning([row]).byUserName('me', 'id-1');
    expect(user).toEqual(row);
  });

  it.each([null, 'id-2'])('omits the email for viewer %s', async (viewerId) => {
    const user = await serviceReturning([row]).byUserName('me', viewerId);
    expect(user).not.toHaveProperty('email');
    expect(user).toMatchObject({ id: 'id-1', userName: 'me' });
  });

  it('throws when the user does not exist', async () => {
    await expect(
      serviceReturning([]).byUserName('nobody', null),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
