import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@workspace/ui/components/card";
import { Skeleton } from "@workspace/ui/components/skeleton";

function IconLabelSkeleton({ width }: { width: string }) {
  return (
    <div className="flex items-center gap-xs">
      <Skeleton className="size-md rounded-sm" />
      <Skeleton className={`h-sm ${width}`} />
    </div>
  );
}

export function QuestionCardFooterSkeleton({
  share = false,
}: {
  share?: boolean;
}) {
  return (
    <CardFooter className="justify-between">
      <div className="flex items-center gap-md">
        <IconLabelSkeleton width="w-3xl" />
        {share && <IconLabelSkeleton width="w-2xl" />}
      </div>
      <div className="rounded-full border border-border/60 p-xxs">
        <Skeleton className="h-xl w-24 rounded-full" />
      </div>
    </CardFooter>
  );
}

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
          <div className="flex h-[22.5px] items-center">
            <Skeleton className="h-4.5 w-full" />
          </div>
          <div className="flex h-[22.5px] items-center">
            <Skeleton className="h-4.5 w-3/5" />
          </div>
        </div>
        <div className="flex flex-col">
          {lines.map((width, i) => (
            <div key={i} className="flex h-5 items-center">
              <Skeleton className={`h-3.5 ${width}`} />
            </div>
          ))}
        </div>
      </CardContent>
      <QuestionCardFooterSkeleton share={!detail} />
    </Card>
  );
}
