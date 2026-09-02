import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/signup-form";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <AuthScreen
      title="Create your account"
      subtitle="New accounts start with 15 free credits. Search, transcribe, and templatize from day one."
    >
      <SignupForm />
    </AuthScreen>
  );
}
