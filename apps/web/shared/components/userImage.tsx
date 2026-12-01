import { cdnUrl } from "@/shared/lib/cdnUrl";
import { isEmpty } from "@/shared/lib/utils";
import { cn } from "@workspace/ui/lib/utils";
import { CircleUserRound } from "lucide-react";
import Image from "next/image";

export default function UserImage({
  user,
  className,
}: {
  user?: {
    name: string;
    profilePicture: string | null;
  } | null;
  className?: string;
}) {
  if (isEmpty(user)) return <CircleUserRound />;
  const src = user?.profilePicture ? cdnUrl(user.profilePicture) : null;
  return (
    <div
      className={cn(
        "relative flex size-2xl shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-solid border-primary bg-accent text-sm leading-none font-bold text-foreground",
        className
      )}
    >
      {src ? (
        <Image src={src} alt="" fill sizes="3rem" className="object-cover" />
      ) : (
        <span className="uppercase">{user?.name?.slice(0, 1)}</span>
      )}
    </div>
  );
}
