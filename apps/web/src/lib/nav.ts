import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Bookmark,
  CircleHelp,
  CreditCard,
  Download,
  FileText,
  Home,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";

export type AppNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  group: "primary" | "secondary" | "tools" | "library";
};

export const APP_NAV: AppNavItem[] = [
  { href: "/app", label: "Chat", icon: MessageSquare, group: "primary" },
  { href: "/app/home", label: "Studio", icon: Home, group: "tools" },
  { href: "/app/viral-searches", label: "Viral Searches", icon: Search, group: "tools" },
  { href: "/app/viral-creators", label: "Viral Creators", icon: Users, group: "tools" },
  { href: "/app/transcribe", label: "Transcribe", icon: FileText, group: "tools" },
  { href: "/app/templatize", label: "Templatize", icon: Sparkles, group: "tools" },
  { href: "/app/transcripts", label: "Transcripts", icon: FileText, group: "library" },
  { href: "/app/templates", label: "Templates", icon: Sparkles, group: "library" },
  { href: "/app/downloads", label: "Downloads", icon: Download, group: "library" },
  { href: "/app/billing", label: "Billing", icon: CreditCard, group: "secondary" },
  { href: "/app/settings", label: "Settings", icon: Settings, group: "secondary" },
];

export const HEADER_ICONS = {
  bell: Bell,
  help: CircleHelp,
  bookmark: Bookmark,
} as const;

export function isNavActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app" || pathname.startsWith("/app/c/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isChatRoute(pathname: string) {
  return pathname === "/app" || pathname.startsWith("/app/c/");
}
