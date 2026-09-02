"use client";

import { usePathname } from "next/navigation";
import { Bell, CircleHelp, Search, Star } from "lucide-react";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { useAuth } from "@/components/auth/auth-provider";
import { cn } from "@/lib/cn";

function placeholderFor(pathname: string, override?: string) {
  if (override) return override;
  if (pathname.includes("/transcripts")) return "Search transcripts...";
  if (pathname.includes("/viral-searches")) return "Search...";
  return "Search transcripts, creators...";
}

export function TopHeader({
  placeholder,
}: {
  placeholder?: string;
}) {
  const pathname = usePathname();
  const searchPlaceholder = placeholderFor(pathname, placeholder);
  const { user } = useAuth();
  const badge =
    user?.isAnonymous && user.guestActionsRemaining !== null
      ? `${user.guestActionsRemaining} action${user.guestActionsRemaining === 1 ? "" : "s"} left`
      : `${user?.creditsRemaining ?? 0} Credits`;
  const compact = user?.isAnonymous ? user.guestActionsRemaining : (user?.creditsRemaining ?? 0);
  return (
    <header className="flex h-[72px] shrink-0 items-center gap-3 border-b border-line/80 bg-surface/80 px-4 backdrop-blur-sm lg:gap-4 lg:px-8">
      <label className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
        <input
          className={cn(
            "fs-pill-search w-full max-w-[560px] pl-11 pr-4 text-sm text-ink outline-none placeholder:text-muted-2",
            "focus:border-brand/30 focus:ring-2 focus:ring-brand/10",
          )}
          placeholder={searchPlaceholder}
          aria-label="Search"
        />
      </label>

      <div className="flex shrink-0 items-center gap-2.5">
        <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 text-[13px] font-medium text-brand">
          <Star className="h-3.5 w-3.5 fill-brand text-brand" />
          <span className="hidden sm:inline">{badge}</span>
          <span className="sm:hidden">{compact}</span>
        </span>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-canvas"
          aria-label="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </button>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-canvas"
          aria-label="Help"
        >
          <CircleHelp className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </button>
        <ProfileMenu />
      </div>
    </header>
  );
}
