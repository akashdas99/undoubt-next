import { Card, CardContent } from "@workspace/ui/components/card";
import ContributorList from "./contributorList";

const TopContributorsList: React.FC = () => {
  return (
    <aside className="sticky top-[calc(var(--spacing-sm)+var(--spacing-2xl)+var(--spacing-xs)*3+var(--spacing-md))] z-10 hidden self-start px-md lg:block">
      <h2 className="mb-md font-display text-display">Top Contributors</h2>
      <Card size="sm" className="w-dialog">
        <CardContent>
          <ContributorList />
        </CardContent>
      </Card>
    </aside>
  );
};

export default TopContributorsList;
