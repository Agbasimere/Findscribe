"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { PublicUser } from "@findscribe/shared";
import { FieldLabel, PasswordInput, Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/components/auth/auth-provider";

export function LoginForm() {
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
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        }),
      });
      const data = (await response.json()) as { error?: string; user?: PublicUser };
      if (!response.ok || !data.user) {
        setError(data.error ?? "Unable to sign in.");
        return;
      }
      applyUser(data.user);
      router.push("/app");
      router.refresh();
    } catch {
      setError("Unable to sign in. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <FieldLabel>Email</FieldLabel>
        <Input name="email" type="email" autoComplete="email" required placeholder="you@studio.com" />
      </div>
      <div>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput
          name="password"
          autoComplete="current-password"
          required
          minLength={8}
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
        {pending ? "Signing in…" : "Log in"}
      </button>
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-landing-cta">
          Create an account
        </Link>
      </p>
    </form>
  );
}
