import { buttonVariants } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { cn } from "@workspace/ui/lib/utils";
import { Trophy } from "lucide-react";
import ContributorList from "./contributorList";

const TopContributorsSheet: React.FC = () => {
  return (
    <Dialog>
      <DialogTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "lg:hidden"
        )}
      >
        <Trophy />
        <span className="sr-only sm:not-sr-only">Contributors</span>
      </DialogTrigger>
      <DialogContent className="top-auto bottom-0 left-0 max-h-[70dvh] max-w-full translate-x-0 translate-y-0 overflow-y-auto rounded-b-none sm:max-w-full data-open:zoom-in-100 data-open:slide-in-from-bottom data-closed:zoom-out-100 data-closed:slide-out-to-bottom">
        <DialogTitle>Top Contributors</DialogTitle>
        <ContributorList />
      </DialogContent>
    </Dialog>
  );
};

export default TopContributorsSheet;
