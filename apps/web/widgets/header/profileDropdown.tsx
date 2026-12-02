import { userTags } from "@/features/user/api/userTags";
import { isEmpty } from "@/shared/lib/utils";
import { Button } from "@workspace/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { UserRoundCog } from "lucide-react";
import LogoutMenuItem from "@/features/auth/components/logoutMenuItem";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import UserImage from "@/shared/components/userImage";
import type { ProfileUser } from "@/features/user/types";

export async function ProfileDropdown({ user }: { user?: ProfileUser | null }) {
  "use cache";
  cacheTag(userTags.profile());
  cacheLife("hours");

  if (isEmpty(user)) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size={"icon"}
            aria-label="Open account menu"
            data-slot="dropdown-menu-trigger"
            className="rounded-full p-0 text-foreground transition-shadow hover:bg-white hover:text-foreground hover:ring-2 hover:ring-foreground/25 aria-expanded:bg-white data-popup-open:ring-2 data-popup-open:ring-foreground/40 dark:hover:bg-muted dark:aria-expanded:bg-muted"
          >
            <UserImage user={user} />
          </Button>
        }
      />

      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <div className="flex items-center gap-sm px-xs py-xs">
            <UserImage user={user} className="size-2xl" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{user?.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {user?.email}
              </span>
            </div>
          </div>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-xs" />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-xs py-xxs text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Account
          </DropdownMenuLabel>
          <DropdownMenuItem
            nativeButton={false}
            render={<Link href={"/profile"} />}
            className="mx-xxs my-xxs rounded-2xl"
          >
            <UserRoundCog className="text-primary" />
            <span>Profile Settings</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-xs" />

        <DropdownMenuGroup>
          <LogoutMenuItem />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
