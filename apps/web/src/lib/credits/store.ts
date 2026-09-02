import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CreditAccount, CreditTransaction } from "@findscribe/shared";

type Store = {
  accounts: Record<string, CreditAccount>;
  transactions: CreditTransaction[];
};

function storePath() {
  return path.join(process.cwd(), ".data", "credits.json");
}

async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(storePath(), "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    return { accounts: {}, transactions: [] };
  }
}

async function writeStore(store: Store) {
  const dir = path.dirname(storePath());
  await mkdir(dir, { recursive: true });
  await writeFile(storePath(), JSON.stringify(store, null, 2), "utf8");
}

let queue: Promise<void> = Promise.resolve();

export function withCreditStore<T>(fn: (store: Store) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const store = await readStore();
    const result = await fn(store);
    await writeStore(store);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
