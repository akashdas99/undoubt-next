export type VoteType = "like" | "dislike";

export type Question = {
  id: string;
  title: string;
  description: string;
  author: {
    name: string;
    profilePicture: string | null;
  };
  answersCount: number;
  createdAt: Date | string;
  authorId: string;
  slug: string;
  likes: number;
  dislikes: number;
  userVote: VoteType | null;
};

export type QuestionContent = Pick<
  Question,
  "id" | "title" | "description" | "author" | "authorId" | "createdAt" | "slug"
>;

export type QuestionStats = Pick<
  Question,
  "id" | "answersCount" | "likes" | "dislikes" | "userVote"
>;

export type PaginatedResponse = {
  data: Question[];
  pagination: {
    nextCursor: string | null;
  };
};
