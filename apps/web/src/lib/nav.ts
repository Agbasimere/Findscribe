import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Bookmark,
  CircleHelp,
  CreditCard,
  Download,
  FileText,
  Home,
  Search,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";

export type AppNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  group: "primary" | "secondary";
};

export const APP_NAV: AppNavItem[] = [
  { href: "/app", label: "Home", icon: Home, group: "primary" },
  { href: "/app/viral-searches", label: "Viral Searches", icon: Search, group: "primary" },
  { href: "/app/viral-creators", label: "Viral Creators", icon: Users, group: "primary" },
  { href: "/app/transcripts", label: "Transcripts", icon: FileText, group: "primary" },
  { href: "/app/templates", label: "Templates", icon: Sparkles, group: "primary" },
  { href: "/app/downloads", label: "Downloads", icon: Download, group: "primary" },
  { href: "/app/billing", label: "Billing", icon: CreditCard, group: "secondary" },
  { href: "/app/settings", label: "Settings", icon: Settings, group: "secondary" },
];

export const HEADER_ICONS = {
  bell: Bell,
  help: CircleHelp,
  bookmark: Bookmark,
} as const;

export function isNavActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}
