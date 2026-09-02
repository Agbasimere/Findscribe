"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";

export function CreditsUsageCard() {
  const { user } = useAuth();
  const remaining = user?.isAnonymous
    ? (user.guestActionsRemaining ?? 0)
    : (user?.creditsRemaining ?? 0);
  const included = user?.isAnonymous
    ? 2
    : Math.max(
        (user?.lifetimeGranted ?? 0) + (user?.lifetimePurchased ?? 0),
        remaining,
        1,
      );
  const remainingPct = Math.min(100, Math.round((remaining / included) * 100));

  return (
    <Card className="relative overflow-hidden p-6">
      <span className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-red-100/80 blur-2xl" />
      <h2 className="text-base font-semibold text-ink">Usage & Credits</h2>
      <p className="mt-4 text-[22px] font-semibold tracking-tight">
        <span className="text-brand">{remaining}</span>
        <span className="text-ink">
          {" "}
          / {included} {user?.isAnonymous ? "free actions" : "remaining"}
        </span>
      </p>
      <div className="fs-progress mt-4">
        <span style={{ width: `${remainingPct}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">
        {user?.isAnonymous
          ? "Create an account for starter credits. Guest actions do not use the ledger."
          : "Add free test credits on Billing whenever you run low. Stripe is not connected yet."}
      </p>
      <Link
        href={user?.isAnonymous ? "/signup" : "/app/billing"}
        className="mt-5 flex h-10 w-full items-center justify-center rounded-[10px] border border-line bg-surface text-sm font-medium text-ink hover:bg-canvas"
      >
        {user?.isAnonymous ? "Create account" : "Add test credits"}
      </Link>
    </Card>
  );
}
