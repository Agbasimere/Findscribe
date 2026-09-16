"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { AppThemeProvider } from "@/components/theme/app-theme";
import { ChatSidebar, ChatSidebarCollapsed } from "@/components/chat/chat-sidebar";
import { useAuth } from "@/components/auth/auth-provider";
import { ChatStoreProvider, useChatStore } from "@/lib/chat/store";
import { APP_NAV, isChatRoute, isNavActive } from "@/lib/nav";

function pageTitle(pathname: string, chatTitle: string) {
  if (isChatRoute(pathname)) return chatTitle;
  const match = APP_NAV.filter((item) => item.href !== "/app" && isNavActive(pathname, item.href)).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
  return match?.label ?? "FindScribe";
}

function ChatShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const store = useChatStore();
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const chat = isChatRoute(pathname);
  const activeId = pathname.startsWith("/app/c/") ? pathname.split("/")[3] : undefined;
  const title = pageTitle(pathname, store.getThread(activeId)?.title ?? "New chat");

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function onDelete(id: string) {
    store.deleteThread(id);
    if (activeId === id) router.push("/app");
  }

  return (
    <div className="flex h-full min-h-0 w-full bg-canvas text-ink">
      <div className="hidden h-full lg:flex">
        {desktopOpen ? (
          <ChatSidebar
            threads={store.threads}
            activeId={activeId}
            onCollapse={() => setDesktopOpen(false)}
            onDelete={onDelete}
          />
        ) : (
          <ChatSidebarCollapsed onExpand={() => setDesktopOpen(true)} />
        )}
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[min(272px,88vw)]">
            <ChatSidebar
              threads={store.threads}
              activeId={activeId}
              onClose={() => setMobileOpen(false)}
              onDelete={onDelete}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-canvas">
        <header className="flex h-12 shrink-0 items-center gap-1 px-3">
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-lg text-ink hover:bg-[var(--fs-hover)] lg:hidden"
            aria-label="Open sidebar"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <p className="inline-flex min-w-0 items-center gap-1 truncate px-1 text-[15px] text-ink">
            <span className="truncate">{title}</span>
            {chat ? <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.6} /> : null}
          </p>
        </header>
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          {chat ? children : <div className="h-full overflow-y-auto">{children}</div>}
        </div>
      </div>
    </div>
  );
}

export function ChatShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  return (
    <AppThemeProvider>
      <ChatStoreProvider userId={user?.uid} loading={loading}>
        <ChatShellFrame>{children}</ChatShellFrame>
      </ChatStoreProvider>
    </AppThemeProvider>
  );
}
