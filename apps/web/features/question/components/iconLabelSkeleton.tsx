import { cn } from "@workspace/ui/lib/utils";
import { Skeleton } from "@workspace/ui/components/skeleton";

export function IconLabelSkeleton({ width }: { width: string }) {
  return (
    <div className="flex items-center gap-xs">
      <Skeleton className="size-md rounded-sm" />
      <Skeleton className={cn("h-sm", width)} />
    </div>
  );
}
