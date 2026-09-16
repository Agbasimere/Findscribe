"use client";

import { usePathname } from "next/navigation";
import { Bell, CircleHelp, Search, Star } from "lucide-react";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { MobileSectionMenu } from "@/components/layout/mobile-nav";
import { useAuth } from "@/components/auth/auth-provider";
import { cn } from "@/lib/cn";

function placeholderFor(pathname: string, override?: string) {
  if (override) return override;
  if (pathname.includes("/transcripts")) return "Search transcripts...";
  if (pathname.includes("/viral-searches")) return "Search...";
  if (pathname.includes("/viral-creators")) return "Search creators...";
  return "Search...";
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
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-1.5 border-b border-line/80 bg-surface/80 px-2 backdrop-blur-sm sm:gap-2 sm:px-3 lg:h-[72px] lg:gap-4 lg:px-8">
      <MobileSectionMenu />
      <label className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2 lg:left-4" />
        <input
          className={cn(
            "fs-pill-search w-full min-w-0 max-w-[560px] overflow-hidden pl-9 pr-3 text-sm text-ink outline-none placeholder:truncate placeholder:text-muted-2 lg:pl-11 lg:pr-4",
            "focus:border-brand/30 focus:ring-2 focus:ring-brand/10",
          )}
          placeholder={searchPlaceholder}
          aria-label="Search"
        />
      </label>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5 lg:gap-2.5">
        <span className="inline-flex h-8 items-center gap-1 rounded-full border border-red-100 bg-red-50 px-2 text-[12px] font-medium text-brand sm:h-9 sm:gap-1.5 sm:px-3 sm:text-[13px]">
          <Star className="h-3.5 w-3.5 fill-brand text-brand" />
          <span className="hidden sm:inline">{badge}</span>
          <span className="sm:hidden">{compact}</span>
        </span>
        <button
          type="button"
          className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:bg-canvas sm:h-9 sm:w-9"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.7} />
        </button>
        <button
          type="button"
          className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:bg-canvas sm:h-9 sm:w-9"
          aria-label="Help"
        >
          <CircleHelp className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.7} />
        </button>
        <ProfileMenu />
      </div>
    </header>
  );
}
