import { ChevronDown } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useMatches } from "react-router";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";
import { MORE_ITEM, MORE_PAGES, NAV_ITEMS, type NavItem } from "./nav";

/** Every page inside the shell sets its title with `handle: { title } satisfies PageHandle`. */
export interface PageHandle {
  title: string;
}

function usePageTitle(): string {
  const handle = useMatches().at(-1)?.handle as PageHandle | undefined;
  return handle?.title ?? "";
}

export function AppShell() {
  const title = usePageTitle();

  return (
    <div className="lg:flex">
      <title>{`${title} — Make My Marriage`}</title>
      <Sidebar />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="border-b p-4 lg:border-none lg:px-8 lg:pt-8 lg:pb-0">
          <h1 className="mx-auto max-w-[1200px] truncate font-serif text-headline-md lg:text-headline-lg">
            {title}
          </h1>
        </header>
        <main className="flex-1 px-4 py-6 lg:px-8">
          <div className="mx-auto max-w-[1200px]">
            <Outlet />
          </div>
        </main>
        <TabBar />
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-62 shrink-0 flex-col gap-6 overflow-y-auto border-r bg-surface p-4 lg:flex">
      <Link
        to="/app/home"
        className="rounded-md pt-1 outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Brand />
      </Link>
      <WeddingSwitcher />
      <nav aria-label="Workspace" className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex h-10 shrink-0 items-center gap-3 rounded-md px-3 text-label-md transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isActive
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-muted hover:bg-background hover:text-on-surface",
              )
            }
          >
            <Icon aria-hidden className="size-4.5" strokeWidth={1.5} />
            {label}
          </NavLink>
        ))}
      </nav>
      <CurrentUser />
    </aside>
  );
}

/** Placeholder: Phase 1 (auth) fills this in from GET /auth/me. */
function WeddingSwitcher() {
  return (
    <button
      type="button"
      disabled
      className="flex w-full items-center justify-between gap-2 rounded-md border bg-background p-3 text-left"
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-title-md">Priya &amp; Arjun</span>
        <span className="truncate text-body-sm text-on-surface-muted">Sample wedding</span>
      </span>
      <ChevronDown aria-hidden className="size-4 text-on-surface-muted" strokeWidth={1.5} />
    </button>
  );
}

/** Placeholder: Phase 1 (auth) fills this in from GET /auth/me. */
function CurrentUser() {
  return (
    <div className="mt-auto flex items-center gap-3 border-t px-2 pt-4">
      <span
        aria-hidden
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-label-md text-on-primary-container"
      >
        PS
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-label-md">Priya Sharma</span>
        <span className="text-body-sm text-on-surface-muted">Sample user</span>
      </span>
    </div>
  );
}

function TabBar() {
  const { pathname } = useLocation();
  const inMore = [MORE_ITEM, ...MORE_PAGES].some(({ to }) => pathname.startsWith(to));

  return (
    <nav
      aria-label="Workspace"
      className="sticky bottom-0 grid grid-cols-5 border-t bg-surface px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {NAV_ITEMS.filter((item) => item.tab).map((item) => (
        <Tab key={item.to} item={item} active={pathname.startsWith(item.to)} />
      ))}
      <Tab item={MORE_ITEM} active={inMore} />
    </nav>
  );
}

function Tab({ item: { label, to, icon: Icon }, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 flex-col items-center justify-center gap-1 rounded-md text-label-sm outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active ? "text-primary" : "text-on-surface-muted",
      )}
    >
      <Icon aria-hidden className="size-5" strokeWidth={1.5} />
      {label}
    </Link>
  );
}
