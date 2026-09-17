import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/signup-form";
import { AuthScreen } from "@/components/auth/auth-screen";
import { redirectIfSignedIn } from "@/lib/auth/gate";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  await redirectIfSignedIn(next);
  return (
    <AuthScreen
      title="Create your account"
      subtitle="New accounts start with 15 free credits. Ask Lisa in chat to search, transcribe, and templatize."
    >
      <SignupForm />
    </AuthScreen>
  );
}
