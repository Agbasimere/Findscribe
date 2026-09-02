"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import { Avatar } from "@/components/brand/logo";
import { useAuth } from "@/components/auth/auth-provider";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

export function ProfileMenu() {
  const { user, logout } = useAuth();
  const router = useRouter();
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
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const name = user?.name ?? "Guest";
  const email = user?.isAnonymous ? "Guest session" : (user?.email ?? "Signed in");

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
          "flex h-9 items-center gap-1 rounded-full border border-line bg-surface pl-0.5 pr-1.5 hover:border-brand/30 hover:bg-canvas",
          open && "border-brand/30 bg-canvas",
        )}
      >
        <Avatar initials={user?.initials ?? "G"} size="sm" />
        <ChevronDown
          className={cn("h-3.5 w-3.5 text-muted transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_18px_40px_rgb(15_23_42/0.14)]"
        >
          <div className="border-b border-line px-3.5 py-3">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{email}</p>
          </div>
          <div className="p-1.5">
            <Link
              href="/app/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-canvas"
            >
              <Settings className="h-4 w-4 text-muted" />
              Settings
            </Link>
            {user?.isAnonymous ? (
              <Link
                href="/signup"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-canvas"
              >
                <UserRound className="h-4 w-4 text-muted" />
                Create account
              </Link>
            ) : null}
            <button
              type="button"
              role="menuitem"
              disabled={loggingOut}
              onClick={() => void onLogout()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-ink hover:bg-canvas disabled:opacity-60"
            >
              {loggingOut ? <Spinner /> : <LogOut className="h-4 w-4 text-muted" />}
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
