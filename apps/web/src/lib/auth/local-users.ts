import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

type StoredUser = {
  uid: string;
  email: string;
  displayName: string | null;
  passwordHash: string;
  salt: string;
  createdAt: string;
};

type Store = { users: Record<string, StoredUser> };

function storePath() {
  return path.join(process.cwd(), ".data", "users.json");
}

async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(storePath(), "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    return { users: {} };
  }
}

async function writeStore(store: Store) {
  const dir = path.dirname(storePath());
  await mkdir(dir, { recursive: true });
  await writeFile(storePath(), JSON.stringify(store, null, 2), "utf8");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const derived = (await scrypt(password, salt, 32)) as Buffer;
  return derived.toString("hex");
}

export async function findLocalUserByEmail(email: string): Promise<StoredUser | null> {
  const store = await readStore();
  return store.users[email.toLowerCase()] ?? null;
}

export async function saveLocalUser(input: {
  uid: string;
  email: string;
  password: string;
  displayName: string | null;
}): Promise<StoredUser> {
  const email = input.email.toLowerCase();
  const salt = randomBytes(16).toString("hex");
  const passwordHash = await hashPassword(input.password, salt);
  const record: StoredUser = {
    uid: input.uid,
    email,
    displayName: input.displayName,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
  };
  const store = await readStore();
  store.users[email] = record;
  await writeStore(store);
  return record;
}

export async function verifyLocalPassword(user: StoredUser, password: string): Promise<boolean> {
  const hashed = await hashPassword(password, user.salt);
  const left = Buffer.from(hashed, "hex");
  const right = Buffer.from(user.passwordHash, "hex");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
