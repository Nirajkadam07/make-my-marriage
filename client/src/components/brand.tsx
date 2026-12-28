import { cn } from "@/lib/utils";

/** The MM monogram and wordmark, until there is a real logo. */
export function Brand({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-serif text-headline-sm text-on-surface",
        className,
      )}
    >
      <span
        aria-hidden
        className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background leading-none"
      >
        MM
        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-accent" />
      </span>
      <span className="whitespace-nowrap">Make My Marriage</span>
    </span>
  );
}
