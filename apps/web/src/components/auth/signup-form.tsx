"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { PublicUser } from "@findscribe/shared";
import { FieldLabel, PasswordInput, Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/components/auth/auth-provider";

export function SignupForm() {
  const router = useRouter();
  const { applyUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: String(form.get("displayName") ?? ""),
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        }),
      });
      const data = (await response.json()) as { error?: string; user?: PublicUser };
      if (!response.ok || !data.user) {
        setError(data.error ?? "Unable to create account.");
        return;
      }
      applyUser(data.user);
      const next = new URL(window.location.href).searchParams.get("next");
      router.push(next && next.startsWith("/app") && !next.startsWith("//") ? next : "/app");
      router.refresh();
    } catch {
      setError("Unable to create account. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <FieldLabel>Name</FieldLabel>
        <Input name="displayName" autoComplete="name" required placeholder="Alex Morgan" />
      </div>
      <div>
        <FieldLabel>Email</FieldLabel>
        <Input name="email" type="email" autoComplete="email" required placeholder="you@studio.com" />
      </div>
      <div>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
        />
      </div>
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-landing-cta text-[14px] font-semibold tracking-[0.7px] text-white disabled:opacity-60"
      >
        {pending ? <Spinner className="h-[18px] w-[18px]" /> : null}
        {pending ? "Creating account…" : "Create free account"}
      </button>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-landing-cta">
          Log in
        </Link>
      </p>
    </form>
  );
}
