"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, CircleHelp, CreditCard, LogOut, Settings } from "lucide-react";
import { Avatar } from "@/components/brand/logo";
import { useAuth } from "@/components/auth/auth-provider";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

function leaveToLanding() {
  window.location.replace("/");
}

export function ProfileMenu() {
  const { user, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await logout();
      leaveToLanding();
    } catch {
      setLoggingOut(false);
    }
  }

  const name = loading ? "…" : (user?.name ?? "Account");
  const plan = (user?.planLabel ?? "Free").replace(/ plan$/i, "");
  const email = user?.email ?? "";
  const credits = user?.creditsRemaining;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-[var(--fs-hover)]",
          open && "bg-[var(--fs-hover)]",
        )}
      >
        <Avatar initials={user?.initials ?? "·"} size="sm" />
        <span className="min-w-0 flex-1 truncate text-[13px] text-ink">
          {name}
          <span className="text-muted-2"> · {plan}</span>
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-muted-2 transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute bottom-[calc(100%+8px)] left-0 z-50 w-[min(18rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-[0_16px_48px_rgb(0_0_0/0.45)]"
        >
          {email ? (
            <p className="truncate px-3.5 py-2 text-[12px] text-muted-2">{email}</p>
          ) : null}
          <div className="border-t border-line py-1">
            <Link
              href="/app/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-ink hover:bg-[var(--fs-hover)]"
            >
              <Settings className="h-4 w-4 text-muted-2" strokeWidth={1.6} />
              Settings
            </Link>
            <Link
              href="/app/billing"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-2 px-3.5 py-2 text-[13px] text-ink hover:bg-[var(--fs-hover)]"
            >
              <span className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4 text-muted-2" strokeWidth={1.6} />
                Billing
              </span>
              {typeof credits === "number" ? (
                <span className="text-[12px] text-muted-2">{credits} credits</span>
              ) : null}
            </Link>
            <a
              href="mailto:hello@findscribe.com"
              role="menuitem"
              className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-ink hover:bg-[var(--fs-hover)]"
            >
              <CircleHelp className="h-4 w-4 text-muted-2" strokeWidth={1.6} />
              Get help
            </a>
          </div>
          <div className="border-t border-line py-1">
            <button
              type="button"
              role="menuitem"
              disabled={loggingOut}
              onClick={() => void onLogout()}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-ink hover:bg-[var(--fs-hover)] disabled:opacity-60"
            >
              {loggingOut ? <Spinner /> : <LogOut className="h-4 w-4 text-muted-2" strokeWidth={1.6} />}
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
