import { Card, CardContent, CardHeader } from "@workspace/ui/components/card";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import { QuestionCardFooterSkeleton } from "./questionCardFooterSkeleton";

export function QuestionCardSkeleton({ detail = false }: { detail?: boolean }) {
  const lines = detail
    ? ["w-full", "w-full", "w-11/12", "w-2/5"]
    : ["w-full", "w-3/5"];

  return (
    <Card size="sm">
      <CardHeader>
        <Skeleton className="size-2xl rounded-full" />
        <Skeleton className="h-sm w-3xl" />
        <Skeleton className="h-sm w-2xl" />
      </CardHeader>
      <CardContent className="space-y-xs">
        <div className="flex flex-col">
          <div className="flex h-line-title items-center">
            <Skeleton className="h-bar-lg w-full" />
          </div>
          <div className="flex h-line-title items-center">
            <Skeleton className="h-bar-lg w-3/5" />
          </div>
        </div>
        <div className="flex flex-col">
          {lines.map((width, i) => (
            <div key={i} className="flex h-line-body items-center">
              <Skeleton className={cn("h-bar-sm", width)} />
            </div>
          ))}
        </div>
      </CardContent>
      <QuestionCardFooterSkeleton share={!detail} />
    </Card>
  );
}
