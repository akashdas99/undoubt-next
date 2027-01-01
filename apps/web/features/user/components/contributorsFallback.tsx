import { CONTRIBUTOR_SKELETON_COUNT } from "@/shared/config/constants";
import { Skeleton } from "@workspace/ui/components/skeleton";

export default function ContributorsFallback() {
  return (
    <div className="flex flex-col gap-sm">
      {Array.from({ length: CONTRIBUTOR_SKELETON_COUNT }).map((_, i) => (
        <div key={i} className="flex items-center gap-sm">
          <Skeleton className="size-2xl rounded-full" />
          <div className="flex-1 space-y-xs">
            <Skeleton className="h-md w-3xl" />
            <Skeleton className="h-sm w-3xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
