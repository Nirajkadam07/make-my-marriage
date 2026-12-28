/** Placeholder: the invitations module shows the household's events and RSVP here. */
export function InvitePage() {
  return (
    <div className="flex w-full flex-col items-center gap-4 rounded-xl border bg-surface p-8 text-center">
      <title>Wedding invitation</title>
      <h1 className="font-serif text-headline-lg">You&apos;re invited</h1>
      <span aria-hidden className="h-px w-16 bg-accent" />
      <p className="text-body-lg text-on-surface-muted">Your invitation will appear here.</p>
    </div>
  );
}
