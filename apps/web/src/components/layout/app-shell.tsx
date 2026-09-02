import type { ReactNode } from "react";
import { AppThemeProvider } from "@/components/theme/app-theme";
import { Sidebar } from "@/components/layout/sidebar";
import { TopHeader } from "@/components/layout/top-header";
import { MobileNav } from "@/components/layout/mobile-nav";

export function AppShell({
  children,
  searchPlaceholder,
}: {
  children: ReactNode;
  searchPlaceholder?: string;
}) {
  return (
    <AppThemeProvider>
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav />
        <TopHeader placeholder={searchPlaceholder} />
        <main className="flex-1">{children}</main>
      </div>
    </AppThemeProvider>
  );
}
