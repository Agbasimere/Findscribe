import type { PaidActionType } from "./guest-actions";

export type CreditTxStatus = "reserved" | "consumed" | "refunded";

export type CreditAccount = {
  uid: string;
  availableCredits: number;
  reservedCredits: number;
  lifetimeGranted: number;
  lifetimePurchased: number;
  lifetimeConsumed: number;
};

export type CreditTransaction = {
  id: string;
  userId: string;
  actionType: PaidActionType | "grant" | "purchase";
  cost: number;
  delta: number;
  status: CreditTxStatus;
  idempotencyKey: string;
  resourceId?: string;
  createdAt: string;
  updatedAt: string;
};

export const DEFAULT_STARTER_CREDITS = 15;

export const DEFAULT_CREDIT_COSTS: Record<PaidActionType, number> = {
  search: 1,
  transcribe: 1,
  templatize: 1,
};

export function emptyCreditAccount(uid: string): CreditAccount {
  return {
    uid,
    availableCredits: 0,
    reservedCredits: 0,
    lifetimeGranted: 0,
    lifetimePurchased: 0,
    lifetimeConsumed: 0,
  };
}

export function assertNonNegative(account: CreditAccount) {
  if (
    account.availableCredits < 0 ||
    account.reservedCredits < 0 ||
    account.lifetimeGranted < 0 ||
    account.lifetimePurchased < 0 ||
    account.lifetimeConsumed < 0
  ) {
    throw new Error("Credit account would go negative.");
  }
}

export function applyGrant(account: CreditAccount, amount: number): CreditAccount {
  if (amount < 0) throw new Error("Grant amount must be >= 0.");
  const next = {
    ...account,
    availableCredits: account.availableCredits + amount,
    lifetimeGranted: account.lifetimeGranted + amount,
  };
  assertNonNegative(next);
  return next;
}

export function applyPurchase(account: CreditAccount, amount: number): CreditAccount {
  if (amount < 0) throw new Error("Purchase amount must be >= 0.");
  const next = {
    ...account,
    availableCredits: account.availableCredits + amount,
    lifetimePurchased: account.lifetimePurchased + amount,
  };
  assertNonNegative(next);
  return next;
}

export const CREDIT_PACKS = [
  {
    id: "pilot",
    name: "Pilot",
    credits: 25,
    priceLabel: "Free while testing",
    blurb: "Enough for a handful of searches and transcripts.",
  },
  {
    id: "studio",
    name: "Studio",
    credits: 100,
    priceLabel: "Free while testing",
    blurb: "The usual test pack. Add it as often as you need.",
    featured: true,
  },
  {
    id: "lab",
    name: "Lab",
    credits: 500,
    priceLabel: "Free while testing",
    blurb: "Stay in flow. Stripe checkout is not connected yet.",
  },
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];

export function creditPackById(id: string) {
  return CREDIT_PACKS.find((pack) => pack.id === id) ?? null;
}

export function applyReserve(
  account: CreditAccount,
  cost: number,
): { ok: true; account: CreditAccount } | { ok: false; reason: "insufficient" } {
  if (cost < 0) throw new Error("Cost must be >= 0.");
  if (account.availableCredits < cost) return { ok: false, reason: "insufficient" };
  const next = {
    ...account,
    availableCredits: account.availableCredits - cost,
    reservedCredits: account.reservedCredits + cost,
  };
  assertNonNegative(next);
  return { ok: true, account: next };
}

export function applyConsumeFromReserve(account: CreditAccount, cost: number): CreditAccount {
  if (cost < 0) throw new Error("Cost must be >= 0.");
  if (account.reservedCredits < cost) {
    throw new Error("Cannot consume more credits than are reserved.");
  }
  const next = {
    ...account,
    reservedCredits: account.reservedCredits - cost,
    lifetimeConsumed: account.lifetimeConsumed + cost,
  };
  assertNonNegative(next);
  return next;
}

export function applyRefundFromReserve(account: CreditAccount, cost: number): CreditAccount {
  if (cost < 0) throw new Error("Cost must be >= 0.");
  if (account.reservedCredits < cost) {
    throw new Error("Cannot refund more credits than are reserved.");
  }
  const next = {
    ...account,
    reservedCredits: account.reservedCredits - cost,
    availableCredits: account.availableCredits + cost,
  };
  assertNonNegative(next);
  return next;
}

export function applyRefundConsumed(account: CreditAccount, cost: number): CreditAccount {
  if (cost < 0) throw new Error("Cost must be >= 0.");
  if (account.lifetimeConsumed < cost) {
    throw new Error("Cannot refund more credits than were consumed.");
  }
  const next = {
    ...account,
    availableCredits: account.availableCredits + cost,
    lifetimeConsumed: account.lifetimeConsumed - cost,
  };
  assertNonNegative(next);
  return next;
}
