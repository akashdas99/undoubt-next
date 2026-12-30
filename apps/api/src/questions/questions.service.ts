import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  answers,
  categories,
  questionCategories,
  questionStats,
  questionVotes,
  questions,
  users,
  type Database,
  type Tx,
  type VoteType,
} from '@workspace/db';
import type {
  DeleteQuestionType,
  EditQuestionType,
  QuestionSort,
  QuestionType,
} from '@workspace/validations/question';
import {
  and,
  asc,
  desc,
  eq,
  exists,
  gt,
  ilike,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { RequestUser } from '../common/session/user.js';
import { createSlug } from '../lib/create-slug.js';
import {
  afterCursor,
  decodeCursor,
  orderBy,
  paginate,
  selectSortValues,
  type SortKey,
} from '../lib/cursor.js';
import { notFoundOrForbidden } from '../lib/errors.js';
import { equalsIgnoreCase, escapeLike } from '../lib/like.js';
import { revalidateQuestion } from '../lib/revalidate-question.js';
import { sanitizeRichText } from '../lib/sanitize-rich-text.js';
import { voteCounterUpdate } from '../lib/vote.js';
import { adjustUserStats } from '../users/adjust-user-stats.js';

export type QuestionListQuery = {
  keyword: string;
  sort: QuestionSort;
  limit: number;
  cursor?: string;
  categories: string[];
  answered?: boolean;
  accepted?: boolean;
  mine?: boolean;
  authorUserName?: string;
};

const QUESTION_SORT_KEYS: Record<QuestionSort, SortKey> = {
  newest: { column: questions.createdAt, type: 'timestamp', direction: 'desc' },
  oldest: { column: questions.createdAt, type: 'timestamp', direction: 'asc' },
  updated: { column: questions.updatedAt, type: 'timestamp', direction: 'desc' },
  mostLiked: { column: questionStats.likes, type: 'integer', direction: 'desc' },
  mostAnswered: {
    column: questionStats.answersCount,
    type: 'integer',
    direction: 'desc',
  },
};

const callerVote = (userId?: string | null) => {
  // Anonymous callers join no vote row
  if (!userId) return sql`false`;
  return and(
    eq(questionVotes.questionId, questions.id),
    eq(questionVotes.userId, userId),
  );
};

const questionColumns = {
  id: questions.id,
  title: questions.title,
  description: questions.description,
  author: { name: users.name, profilePicture: users.profilePicture },
  authorId: questions.authorId,
  createdAt: questions.createdAt,
  slug: questions.slug,
  acceptedAnswerId: questions.acceptedAnswerId,
};

@Injectable()
export class QuestionsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly config: ConfigService,
  ) {}

  async list(query: QuestionListQuery, userId: string | null) {
    const key = QUESTION_SORT_KEYS[query.sort];
    const filters: SQL[] = [];

    if (query.keyword) {
      const pattern = `%${escapeLike(query.keyword)}%`;
      filters.push(
        or(
          ilike(questions.title, pattern),
          ilike(questions.description, pattern),
        )!,
      );
    }
    if (query.categories.length > 0) {
      filters.push(
        exists(
          this.db
            .select({ one: sql`1` })
            .from(questionCategories)
            .innerJoin(
              categories,
              eq(questionCategories.categoryId, categories.id),
            )
            .where(
              and(
                eq(questionCategories.questionId, questions.id),
                or(
                  ...query.categories.map((name) =>
                    equalsIgnoreCase(categories.name, name),
                  ),
                ),
              ),
            ),
        ),
      );
    }
    if (query.answered !== undefined) {
      filters.push(
        query.answered
          ? gt(questionStats.answersCount, 0)
          : eq(questionStats.answersCount, 0),
      );
    }
    if (query.accepted !== undefined) {
      filters.push(
        query.accepted
          ? isNotNull(questions.acceptedAnswerId)
          : isNull(questions.acceptedAnswerId),
      );
    }
    if (query.mine) {
      if (!userId) throw new UnauthorizedException();
      filters.push(eq(questions.authorId, userId));
    }
    if (query.authorUserName) {
      filters.push(eq(users.userName, query.authorUserName));
    }
    if (query.cursor) {
      filters.push(
        afterCursor(
          key,
          questions.id,
          decodeCursor(query.cursor, query.sort, key.type),
        ),
      );
    }

    const rows = await this.db
      .select({
        ...questionColumns,
        answersCount: questionStats.answersCount,
        likes: questionStats.likes,
        dislikes: questionStats.dislikes,
        userVote: questionVotes.vote,
        cursorValues: selectSortValues(key, questions.id),
      })
      .from(questions)
      .innerJoin(users, eq(questions.authorId, users.id))
      .innerJoin(questionStats, eq(questions.id, questionStats.questionId))
      .leftJoin(questionVotes, callerVote(userId))
      .where(and(...filters))
      .orderBy(...orderBy(key, questions.id))
      .limit(query.limit + 1);

    const page = paginate(rows, query.limit, query.sort);
    return { ...page, data: await this.withCategories(page.data) };
  }

  async allSlugs() {
    return this.db
      .select({
        id: questions.id,
        slug: questions.slug,
      })
      .from(questions)
      .orderBy(desc(questions.updatedAt));
  }

  async create(user: RequestUser, questionData: QuestionType) {
    const slug = createSlug(questionData.title);
    await this.db.transaction(async (tx) => {
      const [q] = await tx
        .insert(questions)
        .values({
          title: questionData.title,
          description: sanitizeRichText(questionData.description || ''),
          authorId: user.id,
          slug,
        })
        .returning({ id: questions.id });
      await tx.insert(questionStats).values({ questionId: q.id });
      await this.replaceCategories(tx, q.id, questionData.categoryIds ?? []);
      await adjustUserStats(tx, [{ userId: user.id, questionDelta: 1 }]);
    });
    return { slug };
  }

  async bySlug(slug: string, userId?: string | null) {
    const [question] = await this.db
      .select({
        ...questionColumns,
        answersCount: questionStats.answersCount,
        likes: questionStats.likes,
        dislikes: questionStats.dislikes,
        userVote: questionVotes.vote,
      })
      .from(questions)
      .innerJoin(users, eq(questions.authorId, users.id))
      .innerJoin(questionStats, eq(questions.id, questionStats.questionId))
      .leftJoin(questionVotes, callerVote(userId))
      .where(eq(questions.slug, slug))
      .limit(1);

    if (!question) {
      throw new NotFoundException('Question not found');
    }
    const [withCategories] = await this.withCategories([question]);
    return withCategories;
  }

  async contentBySlug(slug: string) {
    const [question] = await this.db
      .select(questionColumns)
      .from(questions)
      .innerJoin(users, eq(questions.authorId, users.id))
      .where(eq(questions.slug, slug))
      .limit(1);

    if (!question) {
      throw new NotFoundException('Question not found');
    }
    const [withCategories] = await this.withCategories([question]);
    return withCategories;
  }

  async statsBySlug(slug: string, userId?: string | null) {
    const [stats] = await this.db
      .select({
        id: questions.id,
        answersCount: questionStats.answersCount,
        likes: questionStats.likes,
        dislikes: questionStats.dislikes,
        userVote: questionVotes.vote,
      })
      .from(questions)
      .innerJoin(questionStats, eq(questions.id, questionStats.questionId))
      .leftJoin(questionVotes, callerVote(userId))
      .where(eq(questions.slug, slug))
      .limit(1);

    if (!stats) {
      throw new NotFoundException('Question not found');
    }
    return stats;
  }

  async update(user: RequestUser, questionData: EditQuestionType) {
    const slug = await this.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(questions)
        .set({
          title: questionData.title,
          description: sanitizeRichText(questionData.description || ''),
        })
        .where(
          and(
            eq(questions.id, questionData.id),
            eq(questions.authorId, user.id),
          ),
        )
        .returning({ id: questions.id, slug: questions.slug });

      if (!updated) throw notFoundOrForbidden('Question', 'edit');

      if (questionData.categoryIds !== undefined) {
        await this.replaceCategories(tx, updated.id, questionData.categoryIds);
      }
      return updated.slug;
    });

    await revalidateQuestion(this.webOrigin(), slug);
    return { slug };
  }

  async remove(user: RequestUser, questionData: DeleteQuestionType) {
    const questionId = questionData.id;

    const deleted = await this.db.transaction(async (tx) => {
      // Lock the question before reading answers so an insert waits on this row.
      const [locked] = await tx
        .select({ id: questions.id })
        .from(questions)
        .where(
          and(eq(questions.id, questionId), eq(questions.authorId, user.id)),
        )
        .for('update');

      if (!locked) throw notFoundOrForbidden('Question', 'delete');

      // Lock the answer rows so a concurrent delete cannot change this set.
      const answerAuthors = await tx
        .select({ authorId: answers.authorId })
        .from(answers)
        .where(eq(answers.questionId, questionId))
        .for('update');

      // Delete the question. The WHERE enforces ownership.
      // The cascade removes the answers (and the stats row, if it cascades too).
      const [removed] = await tx
        .delete(questions)
        .where(
          and(eq(questions.id, questionId), eq(questions.authorId, user.id)),
        )
        .returning({ slug: questions.slug });

      if (!removed) throw notFoundOrForbidden('Question', 'delete');

      // adjustUserStats merges duplicates and sorts, so just pass raw entries.
      await adjustUserStats(tx, [
        { userId: user.id, questionDelta: -1 },
        ...answerAuthors.map(({ authorId }) => ({
          userId: authorId,
          answerDelta: -1,
        })),
      ]);

      return removed;
    });

    revalidateQuestion(this.webOrigin(), deleted.slug);
    return { slug: deleted.slug };
  }

  private async withCategories<T extends { id: string }>(rows: T[]) {
    const links =
      rows.length === 0
        ? []
        : await this.db
            .select({
              questionId: questionCategories.questionId,
              id: categories.id,
              name: categories.name,
            })
            .from(questionCategories)
            .innerJoin(
              categories,
              eq(questionCategories.categoryId, categories.id),
            )
            .where(
              inArray(
                questionCategories.questionId,
                rows.map((row) => row.id),
              ),
            )
            .orderBy(asc(categories.name));

    const byQuestion = new Map<string, { id: string; name: string }[]>();
    for (const { questionId, ...category } of links) {
      byQuestion.set(questionId, [
        ...(byQuestion.get(questionId) ?? []),
        category,
      ]);
    }
    return rows.map((row) => ({
      ...row,
      categories: byQuestion.get(row.id) ?? [],
    }));
  }

  private webOrigin() {
    return this.config.getOrThrow<string>('WEB_ORIGIN');
  }

  private async replaceCategories(
    tx: Tx,
    questionId: string,
    categoryIds: string[],
  ) {
    const ids = [...new Set(categoryIds.map((id) => id.toLowerCase()))];

    await tx
      .delete(questionCategories)
      .where(eq(questionCategories.questionId, questionId));
    if (ids.length === 0) return;

    const found = await tx
      .select({ id: categories.id })
      .from(categories)
      .where(inArray(categories.id, ids));
    if (found.length !== ids.length) {
      throw new BadRequestException('Unknown category');
    }

    await tx
      .insert(questionCategories)
      .values(ids.map((categoryId) => ({ questionId, categoryId })));
  }

  vote(user: RequestUser, questionId: string, next: VoteType) {
    return this.changeVote(user, questionId, next, (tx) =>
      tx
        .insert(questionVotes)
        .values({ questionId, userId: user.id, vote: next })
        .onConflictDoUpdate({
          target: [questionVotes.userId, questionVotes.questionId],
          set: { vote: next },
        }),
    );
  }

  removeVote(user: RequestUser, questionId: string) {
    return this.changeVote(user, questionId, null, (tx, userVoteRow) =>
      tx.delete(questionVotes).where(userVoteRow),
    );
  }

  private changeVote(
    user: RequestUser,
    questionId: string,
    next: VoteType | null,
    write: (tx: Tx, userVoteRow: SQL | undefined) => Promise<unknown>,
  ) {
    const counts = {
      likes: questionStats.likes,
      dislikes: questionStats.dislikes,
    };
    const statsRow = eq(questionStats.questionId, questionId);
    const userVoteRow = and(
      eq(questionVotes.questionId, questionId),
      eq(questionVotes.userId, user.id),
    );

    return this.db.transaction(async (tx) => {
      // Lock the stats row: proves the question exists and serializes votes on it
      const [stats] = await tx
        .select(counts)
        .from(questionStats)
        .where(statsRow)
        .for('update');
      if (!stats) throw new NotFoundException('Question not found');

      const [existing] = await tx
        .select({ vote: questionVotes.vote })
        .from(questionVotes)
        .where(userVoteRow);
      const previous = existing?.vote ?? null;
      if (previous === next) return { ...stats, userVote: next };

      await write(tx, userVoteRow);

      const [updated] = await tx
        .update(questionStats)
        .set(voteCounterUpdate(questionStats, previous, next))
        .where(statsRow)
        .returning(counts);
      return { ...updated, userVote: next };
    });
  }
}
