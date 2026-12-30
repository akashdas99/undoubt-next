import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  answerComments,
  answerStats,
  answerVotes,
  answers,
  questionStats,
  questions,
  users,
  type Database,
  type Tx,
  type VoteType,
} from '@workspace/db';
import type {
  AnswerSort,
  AnswerType,
  CommentType,
} from '@workspace/validations/answer';
import {
  and,
  eq,
  inArray,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { RequestUser } from '../common/session/user.js';
import {
  afterCursor,
  decodeCursor,
  orderBy,
  paginate,
  selectSortValues,
  type SortKey,
} from '../lib/cursor.js';
import { increment } from '../lib/arithmetic.js';
import { notFoundOrForbidden } from '../lib/errors.js';
import { revalidateQuestion } from '../lib/revalidate-question.js';
import { sanitizeNonEmpty } from '../lib/sanitize-rich-text.js';
import { voteCounterUpdate } from '../lib/vote.js';
import { adjustUserStats } from '../users/adjust-user-stats.js';

export type AnswerListQuery = {
  limit: number;
  cursor?: string;
  sort: AnswerSort;
  mine?: boolean;
};

export type AnswerScope = { questionSlug: string } | { authorUserName: string };

const isAccepted = and(
  isNotNull(questions.acceptedAnswerId),
  eq(questions.acceptedAnswerId, answers.id),
)!.mapWith(Boolean);

const ANSWER_SORT_KEYS: Record<AnswerSort, SortKey> = {
  newest: { column: answers.createdAt, type: 'timestamp', direction: 'desc' },
  oldest: { column: answers.createdAt, type: 'timestamp', direction: 'asc' },
  top: { column: answerStats.score, type: 'integer', direction: 'desc' },
};

const callerVote = (userId?: string | null) => {
  // Anonymous callers join no vote row
  if (!userId) return sql`false`;
  return and(
    eq(answerVotes.answerId, answers.id),
    eq(answerVotes.userId, userId),
  );
};

@Injectable()
export class AnswersService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly config: ConfigService,
  ) {}

  async list(
    scope: AnswerScope,
    query: AnswerListQuery,
    userId?: string | null,
  ) {
    const key = ANSWER_SORT_KEYS[query.sort];
    const filters: SQL[] = [];
    if ('questionSlug' in scope) {
      filters.push(eq(questions.slug, scope.questionSlug));
      // The accepted answer is served by acceptedBySlug, so it can be cached apart from this list
      filters.push(
        or(
          isNull(questions.acceptedAnswerId),
          ne(questions.acceptedAnswerId, answers.id),
        )!,
      );
    } else {
      filters.push(eq(users.userName, scope.authorUserName));
    }

    if (query.mine) {
      if (!userId) throw new UnauthorizedException();
      filters.push(eq(answers.authorId, userId));
    }
    if (query.cursor) {
      filters.push(
        afterCursor(
          key,
          answers.id,
          decodeCursor(query.cursor, query.sort, key.type),
        ),
      );
    }

    const rows = await this.db
      .select({
        id: answers.id,
        description: answers.description,
        authorId: answers.authorId,
        questionId: answers.questionId,
        createdAt: answers.createdAt,
        updatedAt: answers.updatedAt,
        author: {
          name: users.name,
          profilePicture: users.profilePicture,
        },
        question: { title: questions.title, slug: questions.slug },
        likes: answerStats.likes,
        dislikes: answerStats.dislikes,
        commentsCount: answerStats.commentsCount,
        isAccepted,
        userVote: answerVotes.vote,
        cursorValues: selectSortValues(key, answers.id),
      })
      .from(answers)
      .innerJoin(questions, eq(answers.questionId, questions.id))
      .innerJoin(users, eq(answers.authorId, users.id))
      .innerJoin(answerStats, eq(answers.id, answerStats.answerId))
      .leftJoin(answerVotes, callerVote(userId))
      .where(and(...filters))
      .orderBy(...orderBy(key, answers.id))
      .limit(query.limit + 1);

    return paginate(rows, query.limit, query.sort);
  }

  async acceptedBySlug(slug: string) {
    const [answer] = await this.db
      .select({
        id: answers.id,
        description: answers.description,
        authorId: answers.authorId,
        questionId: answers.questionId,
        createdAt: answers.createdAt,
        updatedAt: answers.updatedAt,
        author: { name: users.name, profilePicture: users.profilePicture },
      })
      .from(questions)
      .innerJoin(answers, eq(answers.id, questions.acceptedAnswerId))
      .innerJoin(users, eq(answers.authorId, users.id))
      .where(eq(questions.slug, slug))
      .limit(1);

    if (!answer) throw new NotFoundException('Accepted answer not found');
    return answer;
  }

  async statsById(answerId: string, userId?: string | null) {
    const [stats] = await this.db
      .select({
        id: answers.id,
        likes: answerStats.likes,
        dislikes: answerStats.dislikes,
        commentsCount: answerStats.commentsCount,
        userVote: answerVotes.vote,
      })
      .from(answers)
      .innerJoin(answerStats, eq(answers.id, answerStats.answerId))
      .leftJoin(answerVotes, callerVote(userId))
      .where(eq(answers.id, answerId))
      .limit(1);

    if (!stats) throw new NotFoundException('Answer not found');
    return stats;
  }

  async create(user: RequestUser, slug: string, answerData: AnswerType) {
    const description = sanitizeNonEmpty(answerData.description || '', 'Answer');

    return this.db.transaction(async (tx) => {
      // Bump the counter first: resolves slug → question, proves it exists,
      // and returns the id, all in one statement
      const [stats] = await tx
        .update(questionStats)
        .set({ answersCount: increment(questionStats.answersCount) })
        .where(
          inArray(
            questionStats.questionId,
            tx
              .select({ id: questions.id })
              .from(questions)
              .where(eq(questions.slug, slug)),
          ),
        )
        .returning({ questionId: questionStats.questionId });

      if (!stats) throw new NotFoundException('Question not found'); // rolls back

      const [answer] = await tx
        .insert(answers)
        .values({
          description,
          authorId: user.id,
          questionId: stats.questionId,
        })
        .returning();
      await tx.insert(answerStats).values({ answerId: answer.id });

      await adjustUserStats(tx, [{ userId: user.id, answerDelta: 1 }]);
      return answer;
    });
  }

  async update(user: RequestUser, id: string, answerData: AnswerType) {
    const description = sanitizeNonEmpty(answerData.description || '', 'Answer');

    const [updated] = await this.db
      .update(answers)
      .set({ description })
      .where(and(eq(answers.id, id), eq(answers.authorId, user.id)))
      .returning();

    if (!updated) throw notFoundOrForbidden('Answer', 'edit');
    const acceptedOn = await this.acceptedOnSlug(this.db, id);
    if (acceptedOn) await revalidateQuestion(this.webOrigin(), acceptedOn);
    return updated;
  }

  async remove(user: RequestUser, id: string) {
    const acceptedOn = await this.db.transaction(async (tx) => {
      // Read before the delete: the FK sets acceptedAnswerId to NULL
      const slug = await this.acceptedOnSlug(tx, id);
      const [removed] = await tx
        .delete(answers)
        .where(and(eq(answers.id, id), eq(answers.authorId, user.id)))
        .returning({ questionId: answers.questionId });

      if (!removed) throw notFoundOrForbidden('Answer', 'delete');

      await tx
        .update(questionStats)
        .set({ answersCount: increment(questionStats.answersCount, -1) })
        .where(eq(questionStats.questionId, removed.questionId));
      await adjustUserStats(tx, [{ userId: user.id, answerDelta: -1 }]);
      return slug;
    });
    if (acceptedOn) await revalidateQuestion(this.webOrigin(), acceptedOn);
  }

  vote(user: RequestUser, answerId: string, next: VoteType) {
    return this.changeVote(user, answerId, next, (tx) =>
      tx
        .insert(answerVotes)
        .values({ answerId, userId: user.id, vote: next })
        .onConflictDoUpdate({
          target: [answerVotes.userId, answerVotes.answerId],
          set: { vote: next },
        }),
    );
  }

  removeVote(user: RequestUser, answerId: string) {
    return this.changeVote(user, answerId, null, (tx, userVoteRow) =>
      tx.delete(answerVotes).where(userVoteRow),
    );
  }

  private changeVote(
    user: RequestUser,
    answerId: string,
    next: VoteType | null,
    write: (tx: Tx, userVoteRow: SQL | undefined) => Promise<unknown>,
  ) {
    const counts = { likes: answerStats.likes, dislikes: answerStats.dislikes };
    const statsRow = eq(answerStats.answerId, answerId);
    const userVoteRow = and(
      eq(answerVotes.answerId, answerId),
      eq(answerVotes.userId, user.id),
    );

    return this.db.transaction(async (tx) => {
      // Lock the stats row: proves the answer exists and serializes votes on it
      const [stats] = await tx
        .select(counts)
        .from(answerStats)
        .where(statsRow)
        .for('update');
      if (!stats) throw new NotFoundException('Answer not found');

      const [existing] = await tx
        .select({ vote: answerVotes.vote })
        .from(answerVotes)
        .where(userVoteRow);
      const previous = existing?.vote ?? null;
      if (previous === next) return { ...stats, userVote: next };

      await write(tx, userVoteRow);

      const [updated] = await tx
        .update(answerStats)
        .set(voteCounterUpdate(answerStats, previous, next))
        .where(statsRow)
        .returning(counts);
      return { ...updated, userVote: next };
    });
  }

  async accept(user: RequestUser, answerId: string) {
    const [updated] = await this.db
      .update(questions)
      .set({ acceptedAnswerId: answerId })
      .from(answers)
      .where(
        and(
          eq(answers.id, answerId),
          eq(questions.id, answers.questionId),
          eq(questions.authorId, user.id),
        ),
      )
      .returning({ slug: questions.slug });

    if (!updated) throw notFoundOrForbidden('Answer', 'accept');
    await revalidateQuestion(this.webOrigin(), updated.slug);
  }

  async unaccept(user: RequestUser, answerId: string) {
    const [updated] = await this.db
      .update(questions)
      .set({ acceptedAnswerId: null })
      .where(
        and(
          eq(questions.authorId, user.id),
          eq(questions.acceptedAnswerId, answerId),
        ),
      )
      .returning({ slug: questions.slug });

    if (!updated) {
      throw new NotFoundException({
        statusCode: 404,
        error: 'ANSWER_NOT_ACCEPTED_OR_FORBIDDEN',
        message:
          'Answer is not accepted or you do not have permission to unaccept it',
      });
    }
    await revalidateQuestion(this.webOrigin(), updated.slug);
  }

  async listComments(answerId: string, limit: number, cursor?: string) {
    const key: SortKey = {
      column: answerComments.createdAt,
      type: 'timestamp',
      direction: 'asc',
    };
    const filters: SQL[] = [eq(answerComments.answerId, answerId)];
    if (cursor) {
      filters.push(
        afterCursor(
          key,
          answerComments.id,
          decodeCursor(cursor, 'oldest', key.type),
        ),
      );
    }

    const rows = await this.db
      .select({
        id: answerComments.id,
        description: answerComments.description,
        authorId: answerComments.authorId,
        answerId: answerComments.answerId,
        createdAt: answerComments.createdAt,
        updatedAt: answerComments.updatedAt,
        author: { name: users.name, profilePicture: users.profilePicture },
        cursorValues: selectSortValues(key, answerComments.id),
      })
      .from(answerComments)
      .innerJoin(users, eq(answerComments.authorId, users.id))
      .where(and(...filters))
      .orderBy(...orderBy(key, answerComments.id))
      .limit(limit + 1);

    return paginate(rows, limit, 'oldest');
  }

  async addComment(user: RequestUser, answerId: string, body: CommentType) {
    const description = sanitizeNonEmpty(body.description, 'Comment');

    return this.db.transaction(async (tx) => {
      const [stats] = await tx
        .update(answerStats)
        .set({ commentsCount: increment(answerStats.commentsCount) })
        .where(eq(answerStats.answerId, answerId))
        .returning({ answerId: answerStats.answerId });

      if (!stats) throw new NotFoundException('Answer not found'); // rolls back

      const [comment] = await tx
        .insert(answerComments)
        .values({ description, authorId: user.id, answerId })
        .returning();
      return comment;
    });
  }

  async updateComment(user: RequestUser, id: string, body: CommentType) {
    const description = sanitizeNonEmpty(body.description, 'Comment');

    const [updated] = await this.db
      .update(answerComments)
      .set({ description })
      .where(
        and(eq(answerComments.id, id), eq(answerComments.authorId, user.id)),
      )
      .returning();

    if (!updated) throw notFoundOrForbidden('Comment', 'edit');
    return updated;
  }

  async removeComment(user: RequestUser, id: string) {
    await this.db.transaction(async (tx) => {
      const [removed] = await tx
        .delete(answerComments)
        .where(
          and(eq(answerComments.id, id), eq(answerComments.authorId, user.id)),
        )
        .returning({ answerId: answerComments.answerId });

      if (!removed) throw notFoundOrForbidden('Comment', 'delete');

      await tx
        .update(answerStats)
        .set({ commentsCount: increment(answerStats.commentsCount, -1) })
        .where(eq(answerStats.answerId, removed.answerId));
    });
  }

  private async acceptedOnSlug(db: Database | Tx, answerId: string) {
    const [question] = await db
      .select({ slug: questions.slug })
      .from(questions)
      .where(eq(questions.acceptedAnswerId, answerId));
    return question?.slug;
  }

  private webOrigin() {
    return this.config.getOrThrow<string>('WEB_ORIGIN');
  }
}
