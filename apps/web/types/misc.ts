export type MenuItem = {
  title: string;
  href: string;
  allowedFor: "all" | "loggedInUsers" | "loggedOutUsers";
};

export type AnswersCountData = { answersCount: number };
