CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TYPE "vote_type" AS ENUM('like', 'dislike');--> statement-breakpoint
CREATE TABLE "answer_comments" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"description" text NOT NULL,
	"author_id" uuid NOT NULL,
	"answer_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "answer_stats" (
	"answer_id" uuid PRIMARY KEY,
	"likes" integer DEFAULT 0 NOT NULL,
	"dislikes" integer DEFAULT 0 NOT NULL,
	"score" integer GENERATED ALWAYS AS (likes - dislikes) STORED,
	"comments_count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "answer_votes" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"answer_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"vote" "vote_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "answer_votes_user_id_answer_id_unique" UNIQUE("user_id","answer_id")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"name" varchar(100) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "question_categories" (
	"question_id" uuid,
	"category_id" uuid,
	CONSTRAINT "question_categories_pkey" PRIMARY KEY("question_id","category_id")
);
--> statement-breakpoint
DROP INDEX "question_votes_user_id_idx";--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "accepted_answer_id" uuid;--> statement-breakpoint
ALTER TABLE "answers" ALTER COLUMN "id" SET DEFAULT uuidv7();--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "id" SET DEFAULT uuidv7();--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT uuidv7();--> statement-breakpoint
ALTER TABLE "question_votes" ALTER COLUMN "id" SET DEFAULT uuidv7();--> statement-breakpoint
ALTER TABLE "question_votes" ALTER COLUMN "vote" SET DATA TYPE "vote_type" USING CASE "vote" WHEN 1 THEN 'like'::"vote_type" WHEN -1 THEN 'dislike'::"vote_type" END;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_user_name_key" UNIQUE("user_name");--> statement-breakpoint
CREATE INDEX "answer_comments_answer_created_idx" ON "answer_comments" ("answer_id","created_at","id");--> statement-breakpoint
CREATE INDEX "answer_comments_author_id_idx" ON "answer_comments" ("author_id");--> statement-breakpoint
CREATE INDEX "answers_question_id_created_at_id_idx" ON "answers" ("question_id","created_at","id");--> statement-breakpoint
CREATE INDEX "answers_author_id_idx" ON "answers" ("author_id");--> statement-breakpoint
CREATE INDEX "answer_votes_answer_id_idx" ON "answer_votes" ("answer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "categories_name_lower_idx" ON "categories" (lower("name"));--> statement-breakpoint
CREATE INDEX "question_categories_category_id_idx" ON "question_categories" ("category_id");--> statement-breakpoint
CREATE INDEX "questions_created_at_id_idx" ON "questions" ("created_at","id");--> statement-breakpoint
CREATE INDEX "questions_updated_at_id_idx" ON "questions" ("updated_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "questions_author_id_idx" ON "questions" ("author_id");--> statement-breakpoint
CREATE INDEX "questions_accepted_answer_id_idx" ON "questions" ("accepted_answer_id") WHERE "accepted_answer_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "questions_title_trgm_idx" ON "questions" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "questions_description_trgm_idx" ON "questions" USING gin ("description" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "question_stats_likes_question_id_idx" ON "question_stats" ("likes","question_id");--> statement-breakpoint
CREATE INDEX "question_stats_answers_count_question_id_idx" ON "question_stats" ("answers_count","question_id");--> statement-breakpoint
CREATE INDEX "users_reset_token_idx" ON "users" ("reset_token") WHERE "reset_token" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "answer_comments" ADD CONSTRAINT "answer_comments_author_id_users_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "answer_comments" ADD CONSTRAINT "answer_comments_answer_id_answers_id_fkey" FOREIGN KEY ("answer_id") REFERENCES "answers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "answer_stats" ADD CONSTRAINT "answer_stats_answer_id_answers_id_fkey" FOREIGN KEY ("answer_id") REFERENCES "answers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "answer_votes" ADD CONSTRAINT "answer_votes_answer_id_answers_id_fkey" FOREIGN KEY ("answer_id") REFERENCES "answers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "answer_votes" ADD CONSTRAINT "answer_votes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "question_categories" ADD CONSTRAINT "question_categories_question_id_questions_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "question_categories" ADD CONSTRAINT "question_categories_category_id_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_accepted_answer_id_answers_id_fkey" FOREIGN KEY ("accepted_answer_id") REFERENCES "answers"("id") ON DELETE SET NULL;--> statement-breakpoint
INSERT INTO "answer_stats" ("answer_id", "likes", "dislikes", "comments_count")
SELECT "id", 0, 0, 0 FROM "answers"
ON CONFLICT ("answer_id") DO NOTHING;--> statement-breakpoint
INSERT INTO "categories" ("name") VALUES
  ('Technology'),
  ('Science'),
  ('Health'),
  ('Finance'),
  ('Education'),
  ('Travel'),
  ('Food'),
  ('Entertainment'),
  ('Sports'),
  ('Other')
ON CONFLICT DO NOTHING;
