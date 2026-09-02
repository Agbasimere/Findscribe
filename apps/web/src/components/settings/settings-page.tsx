"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CreditCard, LogOut, Monitor, Shield, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useAuth } from "@/components/auth/auth-provider";
import { useAppTheme } from "@/components/theme/app-theme";

function formatJoined(iso?: string) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 sm:pr-6">
        <p className="text-sm font-medium text-ink">{label}</p>
        {hint ? <p className="mt-1 text-sm leading-relaxed text-muted">{hint}</p> : null}
      </div>
      <div className="shrink-0 sm:text-right">{children}</div>
    </div>
  );
}

export function SettingsPage() {
  const { user, logout, loading } = useAuth();
  const { theme } = useAppTheme();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const guest = Boolean(user?.isAnonymous);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await logout();
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-[720px] px-6 py-8 lg:px-10 lg:py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Account</p>
      <h1 className="mt-2 text-[28px] font-bold tracking-tight text-ink">Settings</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        Workspace identity, appearance, and session. Changes here apply inside the creator dashboard only.
      </p>

      <section className="mt-8">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <UserRound className="h-4 w-4 text-muted" />
          Profile
        </div>
        <Card className="p-6">
          {loading ? (
            <p className="text-sm text-muted">Loading session…</p>
          ) : (
            <>
              <SettingRow label="Display name" hint="Shown in the sidebar and activity header.">
                <p className="text-sm font-semibold text-ink">{user?.name ?? "Guest"}</p>
              </SettingRow>
              <SettingRow
                label="Email"
                hint={guest ? "Guest sessions do not have an email." : "Used to sign in to this workspace."}
              >
                <p className="text-sm font-semibold text-ink">{user?.email ?? "Not signed in"}</p>
              </SettingRow>
              <SettingRow label="Member since">
                <p className="text-sm font-semibold text-ink">{formatJoined(user?.createdAt)}</p>
              </SettingRow>
            </>
          )}
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <CreditCard className="h-4 w-4 text-muted" />
          Plan & usage
        </div>
        <Card className="p-6">
          <SettingRow label="Plan" hint="Upgrade or add test credits from Billing.">
            <p className="text-sm font-semibold text-ink">{user?.planLabel ?? "Free Plan"}</p>
          </SettingRow>
          {guest ? (
            <SettingRow
              label="Guest actions remaining"
              hint="Anonymous use is capped. Create an account for starter credits."
            >
              <p className="text-sm font-semibold text-ink">{user?.guestActionsRemaining ?? 0}</p>
            </SettingRow>
          ) : (
            <SettingRow
              label="Credits remaining"
              hint="Each search, transcribe, and templatize uses credits."
            >
              <p className="text-sm font-semibold text-ink">{user?.creditsRemaining ?? 0}</p>
            </SettingRow>
          )}
          <div className="border-t border-line pt-5">
            <Button href="/app/billing" variant="outline">
              Open billing
            </Button>
          </div>
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <Monitor className="h-4 w-4 text-muted" />
          Appearance
        </div>
        <Card className="p-6">
          <SettingRow
            label="Dark theme"
            hint="Applies to the creator dashboard only. The public landing page stays light."
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wide text-muted">
                {theme === "dark" ? "On" : "Off"}
              </span>
              <ThemeToggle />
            </div>
          </SettingRow>
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <Shield className="h-4 w-4 text-muted" />
          Session
        </div>
        <Card className="p-6">
          <SettingRow
            label="Sign-in"
            hint={
              guest
                ? "You are on a guest session. Create an account to keep credits and library items."
                : "Log out to end this session on this browser."
            }
          >
            <div className="flex flex-wrap justify-end gap-2">
              {loading ? null : guest ? (
                <Button href="/signup">Create account</Button>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-[10px] px-3 text-sm font-medium text-muted hover:text-ink"
                >
                  Switch account
                </Link>
              )}
              <button
                type="button"
                onClick={() => void onLogout()}
                disabled={loggingOut}
                aria-busy={loggingOut}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-line px-4 text-sm font-medium text-ink hover:bg-canvas disabled:opacity-60"
              >
                {loggingOut ? <Spinner /> : <LogOut className="h-4 w-4" />}
                {loggingOut ? "Logging out…" : "Log out"}
              </button>
            </div>
          </SettingRow>
        </Card>
      </section>
    </div>
  );
}
