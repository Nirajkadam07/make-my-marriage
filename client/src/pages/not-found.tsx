import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
      <title>Page not found — Make My Marriage</title>
      <h1 className="font-serif text-headline-lg">We can&apos;t find that page</h1>
      <p className="text-body-lg text-on-surface-muted">
        Check the address, or start again from the beginning.
      </p>
      <Link to="/" className={buttonVariants()}>
        Go to the start page
      </Link>
    </main>
  );
}
