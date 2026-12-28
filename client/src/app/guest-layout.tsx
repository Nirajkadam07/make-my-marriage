import { Outlet } from "react-router";

/** For guests, who have no login and mostly open their link on a phone. */
export function GuestLayout() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-center justify-center px-4 py-12">
      <Outlet />
    </main>
  );
}
