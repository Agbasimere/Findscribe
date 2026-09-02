import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthScreen title="Welcome back" subtitle="Log in to pick up searches, transcripts, and templates.">
      <LoginForm />
    </AuthScreen>
  );
}
