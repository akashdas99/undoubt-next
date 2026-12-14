import { CONTRIBUTOR_SKELETON_COUNT } from "@/shared/config/constants";
import { Skeleton } from "@workspace/ui/components/skeleton";

export default function ContributorsFallback() {
  return (
    <aside className="sticky top-[calc(var(--spacing-sm)+var(--spacing-2xl)+var(--spacing-xs)*3+var(--spacing-md))] z-10 hidden self-start p-md lg:block">
      <div className="mb-md font-display text-display">Top Contributors</div>
      <div className="bordered-card flex w-dialog flex-col gap-sm p-md">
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
    </aside>
  );
}
