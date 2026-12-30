import { getUser } from "@/features/user/api/userApi";
import Profile from "@/features/user/components/profile";
import { httpStatus, nullOn } from "@/shared/api/request";
import { sessionCookie } from "@/shared/api/sessionCookie";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ userName: string }> };

async function findUser(params: Props["params"]) {
  const userName = decodeURIComponent((await params).userName);
  return getUser(userName, await sessionCookie()).catch(
    nullOn(httpStatus.notFound)
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await findUser(params);
  if (!user) return { title: "User Not Found | Undoubt" };

  return {
    title: `${user.name} (@${user.userName}) | Undoubt`,
    description: `${user.name}'s profile on Undoubt.`,
  };
}

export default async function UserPage({ params }: Props) {
  const user = await findUser(params);
  if (!user) notFound();

  return <Profile user={user} />;
}
