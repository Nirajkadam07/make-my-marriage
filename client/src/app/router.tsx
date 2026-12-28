import { createBrowserRouter, Navigate } from "react-router";
import { ComingSoonPage } from "@/pages/coming-soon";
import { HomePage } from "@/pages/home";
import { InvitePage } from "@/pages/invite";
import { LandingPage } from "@/pages/landing";
import { LoginPage } from "@/pages/login";
import { MorePage } from "@/pages/more";
import { NotFoundPage } from "@/pages/not-found";
import { AppShell, type PageHandle } from "./app-shell";
import { GuestLayout } from "./guest-layout";
import { MORE_ITEM, NAV_ITEMS } from "./nav";

const page = (title: string): PageHandle => ({ title });

/** Pages with a route of their own below. Every other nav item opens the "coming soon" page. */
const built = ["/app/home"];
const comingSoon = NAV_ITEMS.filter(({ to }) => !built.includes(to));

export const router = createBrowserRouter([
  { path: "/", Component: LandingPage },
  { path: "/login", Component: LoginPage },
  {
    path: "/app",
    Component: AppShell,
    children: [
      { index: true, element: <Navigate to="/app/home" replace /> },
      { path: "/app/home", Component: HomePage, handle: page("Home") },
      { path: MORE_ITEM.to, Component: MorePage, handle: page(MORE_ITEM.label) },
      ...comingSoon.map(({ to, label }) => ({
        path: to,
        element: <ComingSoonPage name={label} />,
        handle: page(label),
      })),
    ],
  },
  {
    path: "/invite/:token",
    Component: GuestLayout,
    children: [{ index: true, Component: InvitePage }],
  },
  { path: "*", Component: NotFoundPage },
]);
