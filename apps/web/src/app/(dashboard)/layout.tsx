import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { ChatShell } from "@/components/chat/chat-shell";
import { readSessionFromCookies } from "@/lib/auth/cookies";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await readSessionFromCookies();
  if (!session || session.isAnonymous) {
    redirect("/login?next=/app");
  }
  return <ChatShell>{children}</ChatShell>;
}
