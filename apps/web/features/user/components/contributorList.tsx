import { getTopContributors } from "@/features/user/api/userApi";
import { orNull } from "@/shared/api/request";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import ContributorCard from "./contributorCard";
import ContributorsFallback from "./contributorsFallback";

const ContributorRows: React.FC = async () => {
  "use cache: private";
  cacheLife({ stale: Infinity });

  const response = await getTopContributors().catch(orNull);
  const contributors = (response ?? []).filter(
    (user) => user.questionCount > 0 || user.answerCount > 0
  );

  if (contributors.length === 0) {
    return <p className="text-muted-foreground">No contributors yet</p>;
  }

  return (
    <div className="flex flex-col gap-sm">
      {contributors.map((user, index) => (
        <ContributorCard key={user.id} user={user} rank={index + 1} />
      ))}
    </div>
  );
};

export default function ContributorList() {
  return (
    <Suspense fallback={<ContributorsFallback />}>
      <ContributorRows />
    </Suspense>
  );
}
