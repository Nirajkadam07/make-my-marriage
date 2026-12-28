import {
  Calendar,
  Ellipsis,
  House,
  IdCard,
  Images,
  Mail,
  Settings,
  SquareCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** On phones: in the bottom tab bar. The others are listed under More. */
  tab: boolean;
}

/** The sidebar, in order. */
export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/app/home", icon: House, tab: true },
  { label: "Events", to: "/app/events", icon: Calendar, tab: true },
  { label: "Tasks", to: "/app/tasks", icon: SquareCheck, tab: false },
  { label: "Guests", to: "/app/guests", icon: Users, tab: true },
  { label: "Invitations", to: "/app/invitations", icon: Mail, tab: false },
  { label: "Money", to: "/app/money", icon: Wallet, tab: true },
  { label: "Photos", to: "/app/photos", icon: Images, tab: false },
  { label: "Team", to: "/app/team", icon: IdCard, tab: false },
  { label: "Settings", to: "/app/settings", icon: Settings, tab: false },
];

export const MORE_ITEM: NavItem = { label: "More", to: "/app/more", icon: Ellipsis, tab: true };

export const MORE_PAGES = NAV_ITEMS.filter((item) => !item.tab);
