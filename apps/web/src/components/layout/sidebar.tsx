"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap } from "lucide-react";
import { Logo, Avatar } from "@/components/brand/logo";
import { APP_NAV, isNavActive } from "@/lib/nav";
import { useAuth } from "@/components/auth/auth-provider";
import { cn } from "@/lib/cn";

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const name = user?.name ?? "Guest";
  const planLabel = user?.planLabel ?? "Free Plan";
  const initials = user?.initials ?? "G";
  const primary = APP_NAV.filter((item) => item.group === "primary");
  const secondary = APP_NAV.filter((item) => item.group === "secondary");

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-r border-line bg-surface">
      <div className="px-6 pb-4 pt-7">
        <Logo href="/app" subtitle="Creator Dashboard" />
      </div>

      <nav className="flex-1 space-y-1 px-3 pt-2">
        {primary.map((item) => {
          const active = isNavActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-[10px] px-3 py-[10px] text-[14px] font-medium transition-colors",
                active
                  ? "bg-brand text-white shadow-sm"
                  : "text-slate-500 hover:bg-canvas hover:text-ink",
              )}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              {item.label}
            </Link>
          );
        })}

        <div className="my-4 h-px bg-line" />

        {secondary.map((item) => {
          const active = isNavActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-[10px] px-3 py-[10px] text-[14px] font-medium transition-colors",
                active
                  ? "bg-brand text-white shadow-sm"
                  : "text-slate-500 hover:bg-canvas hover:text-ink",
              )}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-4 px-4 pb-5 pt-2">
        <Link
          href="/app/billing"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#be123c]"
        >
          <Zap className="h-4 w-4 fill-white" />
          Upgrade to Pro
        </Link>
        <div className="flex items-center gap-3 px-1">
          <Avatar initials={initials} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="text-xs text-muted">{planLabel}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
