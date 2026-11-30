export type AnswerListItem = {
  id: string;
  description: string;
  authorId: string;
  questionId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  author: { name: string; profilePicture: string | null };
};

export type Answer = Omit<AnswerListItem, "author">;

export type AnswerListPage = {
  data: AnswerListItem[];
  pagination: {
    nextCursor: string | null;
  };
};
