import {
  applyConsumeFromReserve,
  applyGrant,
  applyPurchase,
  applyRefundConsumed,
  applyRefundFromReserve,
  applyReserve,
  creditPackById,
  emptyCreditAccount,
  type CreditAccount,
  type CreditTransaction,
  type PaidActionType,
} from "@findscribe/shared";
import { parseServerEnv } from "@findscribe/shared/env";
import { withCreditStore } from "@/lib/credits/store";

export class CreditError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: "CREDIT_LIMIT" | "NOT_FOUND" | "INVALID",
  ) {
    super(message);
    this.name = "CreditError";
  }
}

export function creditCosts(): Record<PaidActionType, number> {
  const env = parseServerEnv(process.env);
  return {
    search: env.CREDIT_COST_SEARCH,
    transcribe: env.CREDIT_COST_TRANSCRIBE,
    templatize: env.CREDIT_COST_TEMPLATIZE,
  };
}

export function starterCreditAmount() {
  return parseServerEnv(process.env).STARTER_CREDITS;
}

function now() {
  return new Date().toISOString();
}

function findByKey(store: { transactions: CreditTransaction[] }, key: string) {
  return store.transactions.find((tx) => tx.idempotencyKey === key) ?? null;
}

export async function grantStarterIfNeeded(uid: string): Promise<CreditAccount> {
  const amount = starterCreditAmount();
  const key = `grant:starter:${uid}`;
  return withCreditStore((store) => {
    const existing = findByKey(store, key);
    let account = store.accounts[uid] ?? emptyCreditAccount(uid);
    if (existing) {
      store.accounts[uid] = account;
      return account;
    }
    if (amount > 0) {
      account = applyGrant(account, amount);
      const created = now();
      store.transactions.push({
        id: crypto.randomUUID(),
        userId: uid,
        actionType: "grant",
        cost: amount,
        delta: amount,
        status: "consumed",
        idempotencyKey: key,
        createdAt: created,
        updatedAt: created,
      });
    }
    store.accounts[uid] = account;
    return account;
  });
}

export async function settlePaidAction(input: {
  uid: string;
  actionType: PaidActionType;
  idempotencyKey: string;
  resourceId?: string;
}): Promise<{ account: CreditAccount; charged: boolean; transaction: CreditTransaction }> {
  const cost = creditCosts()[input.actionType];
  await grantStarterIfNeeded(input.uid);

  return withCreditStore((store) => {
    let account = store.accounts[input.uid] ?? emptyCreditAccount(input.uid);
    const existing = findByKey(store, input.idempotencyKey);
    if (existing) {
      if (existing.status === "consumed") {
        return { account, charged: false, transaction: existing };
      }
      if (existing.status === "reserved") {
        account = applyConsumeFromReserve(account, existing.cost);
        existing.status = "consumed";
        existing.updatedAt = now();
        store.accounts[input.uid] = account;
        return { account, charged: true, transaction: existing };
      }
      return { account, charged: false, transaction: existing };
    }

    const reserved = applyReserve(account, cost);
    if (!reserved.ok) {
      throw new CreditError("Not enough credits for this action.", 402, "CREDIT_LIMIT");
    }
    account = reserved.account;
    const created = now();
    const tx: CreditTransaction = {
      id: crypto.randomUUID(),
      userId: input.uid,
      actionType: input.actionType,
      cost,
      delta: -cost,
      status: "reserved",
      idempotencyKey: input.idempotencyKey,
      resourceId: input.resourceId,
      createdAt: created,
      updatedAt: created,
    };
    account = applyConsumeFromReserve(account, cost);
    tx.status = "consumed";
    tx.updatedAt = now();
    store.transactions.push(tx);
    store.accounts[input.uid] = account;
    return { account, charged: true, transaction: tx };
  });
}

export async function refundPaidAction(idempotencyKey: string): Promise<CreditAccount> {
  return withCreditStore((store) => {
    const existing = findByKey(store, idempotencyKey);
    if (!existing) throw new CreditError("Transaction not found.", 404, "NOT_FOUND");
    const account = store.accounts[existing.userId] ?? emptyCreditAccount(existing.userId);
    if (existing.status === "refunded") return account;
    if (existing.status === "consumed") {
      const next = applyRefundConsumed(account, existing.cost);
      existing.status = "refunded";
      existing.updatedAt = now();
      store.accounts[existing.userId] = next;
      return next;
    }
    const next = applyRefundFromReserve(account, existing.cost);
    existing.status = "refunded";
    existing.updatedAt = now();
    store.accounts[existing.userId] = next;
    return next;
  });
}

/** Reserve without consuming — used by tests and later async jobs. */
export async function reservePaidAction(input: {
  uid: string;
  actionType: PaidActionType;
  idempotencyKey: string;
}): Promise<{ account: CreditAccount; transaction: CreditTransaction }> {
  const cost = creditCosts()[input.actionType];
  await grantStarterIfNeeded(input.uid);
  return withCreditStore((store) => {
    let account = store.accounts[input.uid] ?? emptyCreditAccount(input.uid);
    const existing = findByKey(store, input.idempotencyKey);
    if (existing) return { account, transaction: existing };
    const reserved = applyReserve(account, cost);
    if (!reserved.ok) {
      throw new CreditError("Not enough credits for this action.", 402, "CREDIT_LIMIT");
    }
    account = reserved.account;
    const created = now();
    const tx: CreditTransaction = {
      id: crypto.randomUUID(),
      userId: input.uid,
      actionType: input.actionType,
      cost,
      delta: -cost,
      status: "reserved",
      idempotencyKey: input.idempotencyKey,
      createdAt: created,
      updatedAt: created,
    };
    store.transactions.push(tx);
    store.accounts[input.uid] = account;
    return { account, transaction: tx };
  });
}

export async function purchaseCreditPack(input: {
  uid: string;
  packId: string;
  idempotencyKey: string;
}): Promise<{
  account: CreditAccount;
  charged: boolean;
  transaction: CreditTransaction;
  creditsAdded: number;
}> {
  const pack = creditPackById(input.packId);
  if (!pack) throw new CreditError("Unknown credit pack.", 400, "INVALID");
  await grantStarterIfNeeded(input.uid);

  return withCreditStore((store) => {
    let account = store.accounts[input.uid] ?? emptyCreditAccount(input.uid);
    const existing = findByKey(store, input.idempotencyKey);
    if (existing) {
      return { account, charged: false, transaction: existing, creditsAdded: existing.cost };
    }
    account = applyPurchase(account, pack.credits);
    const created = now();
    const tx: CreditTransaction = {
      id: crypto.randomUUID(),
      userId: input.uid,
      actionType: "purchase",
      cost: pack.credits,
      delta: pack.credits,
      status: "consumed",
      idempotencyKey: input.idempotencyKey,
      resourceId: pack.id,
      createdAt: created,
      updatedAt: created,
    };
    store.transactions.push(tx);
    store.accounts[input.uid] = account;
    return { account, charged: true, transaction: tx, creditsAdded: pack.credits };
  });
}

export async function listCreditActivity(uid: string, limit = 12) {
  await grantStarterIfNeeded(uid);
  return withCreditStore((store) => {
    const account = store.accounts[uid] ?? emptyCreditAccount(uid);
    const transactions = store.transactions
      .filter((tx) => tx.userId === uid)
      .slice()
      .reverse()
      .slice(0, limit);
    return { account, transactions };
  });
}
