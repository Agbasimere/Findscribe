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
    <Card className="p-5 sm:p-6">
      <p className="fs-kicker">Usage</p>
      <h2 className="mt-2 text-[15px] text-ink">Credits</h2>
      <p className="mt-4 text-[28px] font-medium tracking-[-0.04em] text-ink">
        {remaining}
        <span className="ml-1 text-[15px] font-normal text-muted">
          / {included} {user?.isAnonymous ? "free actions" : "remaining"}
        </span>
      </p>
      <div className="fs-progress mt-4">
        <span style={{ width: `${remainingPct}%` }} />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        {user?.isAnonymous
          ? "Create an account for starter credits. Guest actions do not use the ledger."
          : "Add free test credits on Billing whenever you run low. Stripe is not connected yet."}
      </p>
      <Link
        href={user?.isAnonymous ? "/signup" : "/app/billing"}
        className="mt-5 flex h-10 w-full items-center justify-center rounded-full border border-black/10 bg-white text-sm font-medium text-ink hover:bg-canvas"
      >
        {user?.isAnonymous ? "Create account" : "Add test credits"}
      </Link>
    </Card>
  );
}
