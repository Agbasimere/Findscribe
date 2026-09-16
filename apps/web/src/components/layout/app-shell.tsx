import type { ReactNode } from "react";
import { ChatShell } from "@/components/chat/chat-shell";

export function AppShell({
  children,
}: {
  children: ReactNode;
  searchPlaceholder?: string;
}) {
  return <ChatShell>{children}</ChatShell>;
}
