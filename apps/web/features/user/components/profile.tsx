import type { PublicUser } from "@/features/user/types";
import type { ReactNode } from "react";
import UserImage from "@/shared/components/userImage";
import ImageUpload from "./imageUpload";

function ProfileRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-xxs text-sm sm:flex-row sm:gap-xs">
      <div className="shrink-0 font-medium opacity-70">{label}</div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function Profile({ user }: { user: PublicUser }) {
  return (
    <div className="mx-auto my-xl w-full max-w-content px-xl">
      <div className="bordered-card p-md">
        <h1 className="mb-xs font-display text-display">Profile Information</h1>
        <div className="flex flex-col items-start gap-md sm:flex-row sm:justify-between">
          <div className="relative">
            <UserImage user={user} className="w-2xl" />
            {user.email && <ImageUpload />}
          </div>
          <div className="flex flex-1 flex-col gap-xs text-sm">
            <ProfileRow label="Name">{user.name}</ProfileRow>
            <ProfileRow label="Username">@{user.userName}</ProfileRow>
            {user.email && <ProfileRow label="Email">{user.email}</ProfileRow>}
            <ProfileRow label="Registered">
              {new Date(user.createdAt).toLocaleDateString()}
            </ProfileRow>
          </div>
        </div>
      </div>
    </div>
  );
}
