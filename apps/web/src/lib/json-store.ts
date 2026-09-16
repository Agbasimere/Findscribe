import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type KvStore = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
};

let kvPromise: Promise<KvStore | null> | null = null;

async function getKv(): Promise<KvStore | null> {
  if (!kvPromise) {
    kvPromise = (async () => {
      try {
        const { getCloudflareContext } = await import("@opennextjs/cloudflare");
        const { env } = await getCloudflareContext({ async: true });
        return (env as CloudflareEnv).FINDSCRIBE_KV ?? null;
      } catch {
        return null;
      }
    })();
  }
  return kvPromise;
}

export async function readJsonStore<T>(relativePath: string, fallback: T): Promise<T> {
  const key = relativePath.replaceAll("\\", "/");
  const kv = await getKv();
  if (kv) {
    const raw = await kv.get(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  try {
    const raw = await readFile(path.join(process.cwd(), relativePath), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJsonStore(relativePath: string, value: unknown) {
  const key = relativePath.replaceAll("\\", "/");
  const kv = await getKv();
  const payload = JSON.stringify(value, null, kv ? 0 : 2);
  if (kv) {
    await kv.put(key, payload);
    return;
  }

  const full = path.join(process.cwd(), relativePath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, payload);
}
