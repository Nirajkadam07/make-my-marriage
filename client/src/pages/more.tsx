import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { MORE_PAGES } from "@/app/nav";
import { Card } from "@/components/ui/card";

/** Phones only: the pages that don't fit in the bottom tab bar. */
export function MorePage() {
  return (
    <Card className="gap-0 divide-y py-0 lg:py-0">
      {MORE_PAGES.map(({ label, to, icon: Icon }) => (
        <Link key={to} to={to} className="flex h-14 items-center gap-3 text-body-md">
          <Icon aria-hidden className="size-5 text-on-surface-muted" strokeWidth={1.5} />
          {label}
          <ChevronRight
            aria-hidden
            className="ml-auto size-4 text-on-surface-muted"
            strokeWidth={1.5}
          />
        </Link>
      ))}
    </Card>
  );
}
