import { cn } from "@workspace/ui/lib/utils";
import { buttonVariants } from "@workspace/ui/components/button";
import Link from "next/link";

const itemClassName =
  "text-foreground hover:bg-white hover:text-foreground aria-expanded:bg-white aria-expanded:text-foreground dark:hover:bg-muted dark:aria-expanded:bg-muted";

export function HeaderNavItem({
  href,
  className,
  children,
  prefetch = true,
  size = "default",
  active = false,
  "aria-label": ariaLabel,
  onClick,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  prefetch?: boolean;
  size?: "default" | "icon";
  active?: boolean;
  "aria-label"?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      prefetch={prefetch}
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      className={cn(
        buttonVariants({ variant: "ghost", size }),
        itemClassName,
        active &&
          "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary dark:bg-primary/15 dark:hover:bg-primary/20",
        className
      )}
    >
      {children}
    </Link>
  );
}
