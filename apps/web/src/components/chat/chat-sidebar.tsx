"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, MessageSquarePlus, PanelLeft, Plus, Trash2 } from "lucide-react";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { APP_NAV, isNavActive } from "@/lib/nav";
import type { ChatThread } from "@/lib/chat/types";
import { cn } from "@/lib/cn";

const STUDIO_NAV_KEY = "findscribe-studio-nav-open";

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: (typeof APP_NAV)[number]["icon"];
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-[14px]",
        active ? "bg-[var(--fs-hover-strong)] text-ink" : "text-muted hover:bg-[var(--fs-hover)] hover:text-ink",
      )}
    >
      <Icon className="h-4 w-4 opacity-80" strokeWidth={1.6} />
      {label}
    </Link>
  );
}

export function ChatSidebar({
  threads,
  activeId,
  onClose,
  onCollapse,
  onDelete,
}: {
  threads: ChatThread[];
  activeId?: string;
  onClose?: () => void;
  onCollapse?: () => void;
  onDelete: (id: string) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const tools = APP_NAV.filter((item) => item.group === "tools");
  const studioHome = tools.find((item) => item.href === "/app/home");
  const StudioIcon = studioHome?.icon;
  const studioTools = tools.filter((item) => item.href !== "/app/home");
  const library = APP_NAV.filter((item) => item.group === "library");
  const studioActive = tools.some((item) => isNavActive(pathname, item.href));
  const [studioOpen, setStudioOpen] = useState(false);

  useEffect(() => {
    try {
      setStudioOpen(window.localStorage.getItem(STUDIO_NAV_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  function persistStudio(open: boolean) {
    setStudioOpen(open);
    try {
      window.localStorage.setItem(STUDIO_NAV_KEY, open ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  function go(href: string) {
    onClose?.();
    router.push(href);
  }

  return (
    <aside className="flex h-full w-[256px] shrink-0 flex-col bg-sidebar text-ink">
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <button
          type="button"
          onClick={() => go("/app")}
          className="flex h-9 flex-1 items-center gap-2 rounded-lg px-2 text-[14px] text-ink hover:bg-[var(--fs-hover)]"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full border border-white/15">
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
          New
        </button>
        {onClose ? (
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-2 hover:bg-[var(--fs-hover-strong)] hover:text-ink lg:hidden"
            aria-label="Close sidebar"
            onClick={onClose}
          >
            <PanelLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
        ) : null}
        {onCollapse ? (
          <button
            type="button"
            className="hidden h-8 w-8 place-items-center rounded-lg text-muted-2 hover:bg-[var(--fs-hover-strong)] hover:text-ink lg:grid"
            aria-label="Collapse sidebar"
            onClick={onCollapse}
          >
            <PanelLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
        ) : null}
      </div>

      <nav className="mt-2 space-y-0.5 px-2">
        {studioHome && StudioIcon ? (
          <div>
            <div
              className={cn(
                "flex items-center rounded-lg",
                !studioOpen && studioActive && "bg-[var(--fs-hover-strong)]",
              )}
            >
              <Link
                href={studioHome.href}
                onClick={onClose}
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-2.5 px-2 py-[7px] text-[14px]",
                  isNavActive(pathname, studioHome.href) || (!studioOpen && studioActive)
                    ? "text-ink"
                    : "text-muted hover:text-ink",
                )}
              >
                <StudioIcon className="h-4 w-4 shrink-0 opacity-80" strokeWidth={1.6} />
                Studio
              </Link>
              <button
                type="button"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-2 hover:bg-[var(--fs-hover)] hover:text-ink"
                aria-label={studioOpen ? "Hide Studio tools" : "Show Studio tools"}
                aria-expanded={studioOpen}
                onClick={() => persistStudio(!studioOpen)}
              >
                <ChevronRight
                  className={cn("h-3.5 w-3.5 transition-transform", studioOpen && "rotate-90")}
                  strokeWidth={1.8}
                />
              </button>
            </div>
            {studioOpen ? (
              <div className="mt-0.5 space-y-0.5 pl-3">
                {studioTools.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    icon={item.icon}
                    active={isNavActive(pathname, item.href)}
                    onClick={onClose}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </nav>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        <p className="px-2 pb-1 text-[12px] text-muted-2">Chats</p>
        {threads.length === 0 ? (
          <p className="px-2 py-2 text-[12px] leading-relaxed text-muted-2">No chats yet.</p>
        ) : (
          <ul>
            {threads.map((thread) => {
              const active = thread.id === activeId;
              return (
                <li key={thread.id} className="group relative">
                  <Link
                    href={`/app/c/${thread.id}`}
                    onClick={() => onClose?.()}
                    className={cn(
                      "flex items-center rounded-lg py-[7px] pr-8 pl-2 text-[14px] leading-snug",
                      active ? "bg-[var(--fs-hover-strong)] text-ink" : "text-muted hover:bg-[var(--fs-hover)] hover:text-ink",
                    )}
                  >
                    <span className="line-clamp-1">{thread.title}</span>
                  </Link>
                  <button
                    type="button"
                    className="absolute right-1 top-1/2 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-2 hover:bg-[var(--fs-hover-strong)] hover:text-ink group-hover:grid"
                    aria-label={`Delete ${thread.title}`}
                    onClick={() => {
                      onDelete(thread.id);
                      if (active) router.push("/app");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-4 px-2 pb-1 text-[12px] text-muted-2">Library</p>
        <nav className="space-y-0.5">
          {library.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavActive(pathname, item.href)}
              onClick={onClose}
            />
          ))}
        </nav>
      </div>

      <div className="px-2 pb-3 pt-1">
        <ProfileMenu />
      </div>
    </aside>
  );
}

export function ChatSidebarCollapsed({ onExpand }: { onExpand: () => void }) {
  return (
    <div className="hidden h-full w-14 shrink-0 flex-col items-center gap-3 bg-sidebar py-3 lg:flex">
      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-[var(--fs-hover-strong)] hover:text-ink"
        aria-label="Open sidebar"
        onClick={onExpand}
      >
        <PanelLeft className="h-4 w-4" strokeWidth={1.6} />
      </button>
      <Link
        href="/app"
        className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-[var(--fs-hover-strong)] hover:text-ink"
        aria-label="New chat"
      >
        <MessageSquarePlus className="h-4 w-4" strokeWidth={1.6} />
      </Link>
    </div>
  );
}
