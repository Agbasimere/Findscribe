"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { formatRelativeTime, type CreditAccount, type CreditTransaction } from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest } from "@/lib/api";
import { cn } from "@/lib/cn";

const TEST_PACKS = [
  {
    id: "pilot" as const,
    name: "Pilot",
    credits: 25,
    priceLabel: "Free while testing",
    blurb: "Enough for a handful of searches and transcripts.",
    featured: false,
  },
  {
    id: "studio" as const,
    name: "Studio",
    credits: 100,
    priceLabel: "Free while testing",
    blurb: "The usual test pack. Add it as often as you need.",
    featured: true,
  },
  {
    id: "lab" as const,
    name: "Lab",
    credits: 500,
    priceLabel: "Free while testing",
    blurb: "Stay in flow. Stripe checkout is not connected yet.",
    featured: false,
  },
];

type PackId = (typeof TEST_PACKS)[number]["id"];

function txLabel(tx: CreditTransaction) {
  if (tx.actionType === "purchase") return `Added ${tx.cost} test credits`;
  if (tx.actionType === "grant") return `Starter grant · ${tx.cost} credits`;
  if (tx.status === "refunded") return `Refunded ${tx.actionType}`;
  return `${tx.actionType} · ${tx.cost} credit${tx.cost === 1 ? "" : "s"}`;
}

export function BillingPage() {
  const { user, applyUser } = useAuth();
  const [account, setAccount] = useState<CreditAccount | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [pendingPack, setPendingPack] = useState<PackId | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const response = await apiRequest<{
      account: CreditAccount | null;
      transactions: CreditTransaction[];
    }>("/api/billing/packs");
    if (response.user) applyUser(response.user);
    setAccount(response.account ?? null);
    setTransactions(response.transactions ?? []);
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addPack(packId: PackId) {
    setPendingPack(packId);
    setError(null);
    setMessage(null);
    const response = await apiRequest<{
      creditsAdded: number;
      account: CreditAccount;
      transactions: CreditTransaction[];
    }>("/api/billing/packs", {
      method: "POST",
      body: JSON.stringify({ packId, idempotencyKey: crypto.randomUUID() }),
    });
    setPendingPack(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      setError(response.error ?? "Could not add credits.");
      return;
    }
    setAccount(response.account);
    setTransactions(response.transactions ?? []);
    setMessage(`${response.creditsAdded} credits added. Header balance updates immediately.`);
  }

  const balance = user?.isAnonymous ? null : (user?.creditsRemaining ?? account?.availableCredits ?? 0);

  return (
    <div className="mx-auto max-w-[1180px] px-6 py-8 lg:px-10 lg:py-10">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted">TEST MODE</p>
      <h1 className="mt-2 text-[30px] font-bold tracking-tight text-ink">Billing</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
        Stripe is not connected. Add test credits to your ledger so search, transcribe, and templatize keep working. Nothing is charged.
      </p>

      <Card className="mt-8 flex flex-wrap items-end justify-between gap-4 p-6">
        <div>
          <p className="text-sm font-medium text-muted">Current balance</p>
          <p className="mt-1 text-[32px] font-bold tracking-tight text-ink">
            {user?.isAnonymous ? "—" : balance}
            <span className="ml-2 text-base font-medium text-muted">
              {user?.isAnonymous ? "guest session" : "credits"}
            </span>
          </p>
        </div>
        {user?.isAnonymous ? (
          <Button href="/signup" className="h-11 rounded-[10px] px-5">
            Create account for credits
          </Button>
        ) : (
          <p className="text-sm text-muted">
            Starter {user?.lifetimeGranted ?? 0}
            {typeof user?.lifetimePurchased === "number" ? ` · Added ${user.lifetimePurchased}` : ""}
          </p>
        )}
      </Card>

      {user?.isAnonymous ? (
        <p className="mt-6 text-sm text-muted">
          Guests use two free actions, not the credit ledger.{" "}
          <Link href="/signup" className="font-semibold text-brand">
            Sign up
          </Link>{" "}
          to add packs.
        </p>
      ) : (
        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {TEST_PACKS.map((pack) => (
            <Card
              key={pack.id}
              className={cn("flex flex-col p-6", pack.featured && "border-brand ring-1 ring-brand")}
            >
              {pack.featured ? (
                <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-brand">
                  <Sparkles className="h-3 w-3" />
                  Suggested
                </span>
              ) : (
                <span className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Pack
                </span>
              )}
              <h2 className="text-lg font-semibold text-ink">{pack.name}</h2>
              <p className="mt-2 text-[28px] font-bold tracking-tight text-ink">
                {pack.credits}
                <span className="ml-1 text-sm font-medium text-muted">credits</span>
              </p>
              <p className="mt-1 text-xs font-medium text-brand">{pack.priceLabel}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{pack.blurb}</p>
              <Button
                className="mt-5 h-11 w-full rounded-[10px]"
                variant={pack.featured ? "primary" : "outline"}
                loading={pendingPack === pack.id}
                onClick={() => void addPack(pack.id)}
              >
                Add {pack.credits} credits
              </Button>
            </Card>
          ))}
        </section>
      )}

      {message ? (
        <p className="mt-5 flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Check className="h-4 w-4" />
          {message}
        </p>
      ) : null}
      {error ? <p className="mt-5 text-sm text-brand">{error}</p> : null}

      {!user?.isAnonymous ? (
        <section className="mt-10">
          <h2 className="text-base font-semibold text-ink">Recent ledger</h2>
          {transactions.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No movements yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line rounded-[14px] border border-line bg-surface">
              {transactions.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{txLabel(tx)}</p>
                    <p className="text-xs text-muted">{formatRelativeTime(tx.createdAt)}</p>
                  </div>
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      tx.delta > 0 ? "text-emerald-700" : "text-ink",
                    )}
                  >
                    {tx.delta > 0 ? "+" : ""}
                    {tx.delta}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
