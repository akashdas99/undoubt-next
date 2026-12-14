"use client";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import QuestionSearch from "@/features/question/components/questionSearch";

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [modKey, setModKey] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setModKey("⌘");
  }, []);

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) {
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label="Search questions"
            aria-keyshortcuts="Control+K Meta+K"
            className="border-border text-foreground hover:bg-white hover:text-foreground aria-expanded:bg-white aria-expanded:text-foreground md:hidden dark:hover:bg-muted dark:aria-expanded:bg-muted"
          />
        }
      >
        <Search />
      </DialogTrigger>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            aria-keyshortcuts="Control+K Meta+K"
            className="hidden gap-xs border-border text-foreground hover:bg-white hover:text-foreground aria-expanded:bg-white aria-expanded:text-foreground md:inline-flex dark:hover:bg-muted dark:aria-expanded:bg-muted"
          />
        }
      >
        <Search />
        Search
        <kbd className="pointer-events-none hidden rounded-sm border border-border bg-background px-xs py-xxs font-sans text-xs text-muted-foreground lg:inline">
          {modKey} K
        </kbd>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] w-11/12 translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search questions</DialogTitle>
        <QuestionSearch onClick={() => handleOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
