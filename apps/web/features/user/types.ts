export type PublicUser = {
  id: string;
  name: string;
  userName: string;
  profilePicture: string | null;
  createdAt: string | Date;
  questionCount: number;
  answerCount: number;
  // Only sent to the profile owner
  email?: string;
};

export type ProfileUser = PublicUser & { email: string };

export type Contributor = PublicUser;
