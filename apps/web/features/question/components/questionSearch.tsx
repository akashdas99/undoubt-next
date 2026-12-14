"use client";

import { SEARCH_DEBOUNCE_MS } from "@/shared/config/constants";
import useDebounce from "@/features/question/hooks/useDebounce";
import { useQuestionsByKeyword } from "@/features/question/hooks/useQuestions";
import {
  CornerDownLeft,
  MessageCircleQuestionMark,
  Search,
  SearchX,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command";
import { Skeleton } from "@workspace/ui/components/skeleton";

const SKELETON_WIDTHS = ["w-4/5", "w-3/5", "w-2/3"];

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-background px-xxs font-sans text-xs leading-none text-muted-foreground">
      {children}
    </kbd>
  );
}

function State({
  icon,
  title,
  hint,
}: {
  icon: React.ReactNode;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-xs px-md py-2xl text-center">
      <span className="mb-xxs flex size-2xl items-center justify-center rounded-full bg-secondary text-muted-foreground [&_svg]:size-md">
        {icon}
      </span>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function QuestionSearch({ onClick }: { onClick?: () => void }) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState<string>("");
  const searchQuestion: string = useDebounce(searchValue, SEARCH_DEBOUNCE_MS);
  const { data, isLoading, isError } = useQuestionsByKeyword(searchQuestion);

  const typed = searchValue.trim();
  const pending = typed !== searchQuestion.trim();
  const hasResults = !!data?.length;

  const selectQuestion = (slug: string) => {
    router.push(`/question/${slug}`);
    onClick?.();
  };

  let body: React.ReactNode;
  if (!typed) {
    body = (
      <State
        icon={<Search />}
        title="Type something to begin your search."
        hint="Search questions by their title."
      />
    );
  } else if (isLoading || (pending && !hasResults)) {
    body = (
      <div aria-busy className="flex flex-col gap-xxs p-xs">
        {SKELETON_WIDTHS.map((width) => (
          <div key={width} className="flex items-center gap-sm px-sm py-sm">
            <Skeleton className="size-md shrink-0 rounded-sm" />
            <Skeleton className={`h-sm rounded-sm ${width}`} />
          </div>
        ))}
      </div>
    );
  } else if (isError) {
    body = (
      <State
        icon={<SearchX />}
        title="Could not search questions."
        hint="Check your connection and try again."
      />
    );
  } else {
    body = (
      <>
        <CommandEmpty>
          <State
            icon={<SearchX />}
            title={`No results for "${typed}"`}
            hint="Try a different keyword."
          />
        </CommandEmpty>
        {hasResults && (
          <CommandGroup heading="Questions" className="p-xs">
            {data?.map((question) => (
              <CommandItem
                key={question.value}
                value={question.value}
                onSelect={selectQuestion}
                disabled={pending}
                asChild
                className="group gap-sm rounded-xl px-sm py-sm"
              >
                <Link href={`/question/${question.value}`}>
                  <MessageCircleQuestionMark />
                  <span className="truncate">{question.label}</span>
                  <CornerDownLeft className="ml-auto opacity-0 group-data-[selected=true]:opacity-100" />
                </Link>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </>
    );
  }

  return (
    <Command
      shouldFilter={false}
      className="relative rounded-none bg-transparent font-sans [&_[data-slot=command-input-wrapper]]:h-14 [&_[data-slot=command-input-wrapper]]:gap-sm [&_[data-slot=command-input-wrapper]]:pr-3xl [&_[data-slot=command-input-wrapper]]:pl-md [&_[data-slot=command-input-wrapper]_svg]:size-5"
    >
      <CommandInput
        value={searchValue}
        onValueChange={setSearchValue}
        placeholder="Got a doubt? Just search it"
        className="h-14 text-base"
      />
      <button
        type="button"
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.stopPropagation();
        }}
        aria-label="Close search"
        className="absolute top-0 right-md flex h-14 items-center text-muted-foreground hover:text-foreground"
      >
        <span className="hidden sm:inline-flex">
          <Kbd>Esc</Kbd>
        </span>
        <X className="size-5 sm:hidden" />
      </button>

      <CommandList className="max-h-[min(60vh,var(--container-narrow))]">
        {body}
      </CommandList>

      <div className="hidden items-center justify-between border-t border-border px-md py-xs text-xs text-muted-foreground sm:flex">
        <div className="flex items-center gap-md">
          <span className="flex items-center gap-xxs">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            to navigate
          </span>
          <span className="flex items-center gap-xxs">
            <Kbd>
              <CornerDownLeft className="size-3" />
            </Kbd>
            to open
          </span>
        </div>
        <span className="flex items-center gap-xxs">
          <Kbd>Esc</Kbd>
          to close
        </span>
      </div>
    </Command>
  );
}
