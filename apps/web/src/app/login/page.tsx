import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { AuthScreen } from "@/components/auth/auth-screen";
import { redirectIfSignedIn } from "@/lib/auth/gate";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  await redirectIfSignedIn(next);
  return (
    <AuthScreen title="Welcome back" subtitle="Log in to pick up chats, searches, transcripts, and templates with Lisa.">
      <LoginForm />
    </AuthScreen>
  );
}
