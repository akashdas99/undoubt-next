"use client";

import { Button } from "@workspace/ui/components/button";
import { DialogClose } from "@workspace/ui/components/dialog";
import { LogOut, UserRoundCog } from "lucide-react";
import Link from "next/link";
import UserImage from "@/shared/components/userImage";
import { profilePath } from "@/features/user/lib/profilePath";
import type { ProfileUser } from "@/features/user/types";
import { useLogout } from "@/features/auth/hooks/useLogout";

export function ProfileMenu({ user }: { user: ProfileUser }) {
  const logout = useLogout();
  return (
    <div className="flex flex-col gap-sm">
      <div className="flex items-center gap-sm rounded-panel bg-card p-sm">
        <UserImage user={user} className="size-2xl" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{user?.name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {user?.email}
          </span>
        </div>
      </div>
      <Button
        variant="ghost"
        nativeButton={false}
        render={<Link href={profilePath(user.userName)} />}
        className="w-full justify-start rounded-2xl px-md"
      >
        <UserRoundCog className="text-primary" />
        Profile Settings
      </Button>
      <DialogClose
        render={
          <Button
            variant="ghost"
            className="w-full justify-start rounded-2xl px-md text-destructive hover:text-destructive"
          />
        }
        onClick={logout}
      >
        <LogOut />
        Log out
      </DialogClose>
    </div>
  );
}
