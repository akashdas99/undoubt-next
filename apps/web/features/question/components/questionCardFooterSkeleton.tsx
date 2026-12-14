import { CardFooter } from "@workspace/ui/components/card";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { IconLabelSkeleton } from "./iconLabelSkeleton";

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
        <Skeleton className="h-xl w-5xl rounded-full" />
      </div>
    </CardFooter>
  );
}
