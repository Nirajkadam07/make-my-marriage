import { Link } from "react-router";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";

/** Placeholder for docs/design/screens/desktop/landing.html. */
export function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <title>Make My Marriage</title>
      <Brand />
      <h1 className="font-serif text-headline-lg lg:text-display">
        Your whole wedding, calmly in one place.
      </h1>
      <p className="text-body-lg text-on-surface-muted">
        Events, guests, invitations and money, from the haldi to the reception.
      </p>
      <Link to="/login" className={buttonVariants()}>
        Log in
      </Link>
    </main>
  );
}
