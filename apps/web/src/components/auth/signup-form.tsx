"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { PublicUser } from "@findscribe/shared";
import { FieldLabel, PasswordInput, Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/components/auth/auth-provider";
import { safeNextPath } from "@/lib/auth/paths";

export function SignupForm() {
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
      window.location.assign(safeNextPath(next));
    } catch {
      setError("Unable to create account. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full min-w-0 space-y-4">
      <div>
        <FieldLabel className="text-lisa-ink">Name</FieldLabel>
        <Input
          name="displayName"
          autoComplete="name"
          required
          placeholder="Alex Morgan"
          className="border-lisa-line bg-lisa-paper text-lisa-ink placeholder:text-lisa-muted focus:border-lisa-terracotta/50 focus:ring-lisa-terracotta/15"
        />
      </div>
      <div>
        <FieldLabel className="text-lisa-ink">Email</FieldLabel>
        <Input
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@studio.com"
          className="border-lisa-line bg-lisa-paper text-lisa-ink placeholder:text-lisa-muted focus:border-lisa-terracotta/50 focus:ring-lisa-terracotta/15"
        />
      </div>
      <div>
        <FieldLabel className="text-lisa-ink">Password</FieldLabel>
        <PasswordInput
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          className="border-lisa-line bg-lisa-paper text-lisa-ink placeholder:text-lisa-muted focus:border-lisa-terracotta/50 focus:ring-lisa-terracotta/15"
        />
      </div>
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-lisa-terracotta text-[14px] font-medium text-white transition hover:bg-lisa-terracotta-dark disabled:opacity-60"
      >
        {pending ? <Spinner className="h-[18px] w-[18px]" /> : null}
        {pending ? "Creating account…" : "Create free account"}
      </button>
      <p className="text-center text-sm text-lisa-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-lisa-ink">
          Log in
        </Link>
      </p>
    </form>
  );
}
