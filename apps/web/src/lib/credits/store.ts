import type { CreditAccount, CreditTransaction } from "@findscribe/shared";
import { readJsonStore, writeJsonStore } from "@/lib/json-store";

type Store = {
  accounts: Record<string, CreditAccount>;
  transactions: CreditTransaction[];
};

const STORE_PATH = ".data/credits.json";

async function readStore(): Promise<Store> {
  return readJsonStore<Store>(STORE_PATH, { accounts: {}, transactions: [] });
}

async function writeStore(store: Store) {
  await writeJsonStore(STORE_PATH, store);
}

let queue: Promise<void> = Promise.resolve();

export function withCreditStore<T>(
  fn: (store: Store) => T | Promise<T>,
  options?: { persist?: boolean },
): Promise<T> {
  const persist = options?.persist !== false;
  const run = queue.then(async () => {
    const store = await readStore();
    const result = await fn(store);
    if (persist) await writeStore(store);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
