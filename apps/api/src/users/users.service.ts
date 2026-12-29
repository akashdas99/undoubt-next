import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { userStats, users, type Database } from '@workspace/db';
import { desc, eq, sql } from 'drizzle-orm';
import type { RequestUser } from '../common/session/user.js';

const publicUser = {
  id: users.id,
  name: users.name,
  userName: users.userName,
  profilePicture: users.profilePicture,
  createdAt: users.createdAt,
};

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  // Private: only for the logged-in user's own account
  async profile(user: RequestUser) {
    const [me] = await this.db
      .select({ ...publicUser, email: users.email, updatedAt: users.updatedAt })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    if (!me) throw new NotFoundException('User not found');
    return me;
  }

  async byUserName(userName: string) {
    const [user] = await this.db
      .select({
        ...publicUser,
        questionCount: sql<number>`coalesce(${userStats.questionCount}, 0)`,
        answerCount: sql<number>`coalesce(${userStats.answerCount}, 0)`,
      })
      .from(users)
      .leftJoin(userStats, eq(userStats.userId, users.id))
      .where(eq(users.userName, userName))
      .limit(1);

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async setProfilePicture(userId: string, pathname: string) {
    if (!pathname.startsWith(`user/${userId}/`)) {
      throw new BadRequestException('Invalid pathname');
    }
    const [user] = await this.db
      .update(users)
      .set({ profilePicture: pathname })
      .where(eq(users.id, userId))
      .returning({ id: users.id });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async topContributors(limit = 10) {
    const contribution = sql`${userStats.questionCount} + ${userStats.answerCount}`;

    return this.db
      .select({
        id: users.id,
        name: users.name,
        userName: users.userName,
        profilePicture: users.profilePicture,
        createdAt: users.createdAt,
        questionCount: userStats.questionCount,
        answerCount: userStats.answerCount,
      })
      .from(userStats)
      .innerJoin(users, eq(users.id, userStats.userId))
      .where(sql`${contribution} > 0`)
      .orderBy(desc(contribution))
      .limit(limit);
  }
}
