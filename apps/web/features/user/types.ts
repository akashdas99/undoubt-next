export type ProfileUser = {
  id: string;
  name: string;
  userName: string;
  email: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  profilePicture: string | null;
};

export type Contributor = {
  id: string;
  name: string;
  userName: string;
  profilePicture: string | null;
  createdAt: string | Date;
  questionCount: number;
  answerCount: number;
};
