import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  LibraryActivity,
  LibraryExport,
  LibrarySearch,
  LibraryTemplate,
  LibraryTranscript,
} from "@findscribe/shared";

export type LibraryFile = {
  searches: LibrarySearch[];
  searchPayloads: Record<string, unknown[]>;
  transcripts: LibraryTranscript[];
  templates: LibraryTemplate[];
  exports: LibraryExport[];
  activity: LibraryActivity[];
};

function emptyLibrary(): LibraryFile {
  return {
    searches: [],
    searchPayloads: {},
    transcripts: [],
    templates: [],
    exports: [],
    activity: [],
  };
}

function storePath() {
  return path.join(process.cwd(), ".data", "library.json");
}

async function readStore(): Promise<LibraryFile> {
  try {
    const raw = await readFile(storePath(), "utf8");
    return { ...emptyLibrary(), ...(JSON.parse(raw) as Partial<LibraryFile>) };
  } catch {
    return emptyLibrary();
  }
}

async function writeStore(store: LibraryFile) {
  const dir = path.dirname(storePath());
  await mkdir(dir, { recursive: true });
  await writeFile(storePath(), JSON.stringify(store, null, 2), "utf8");
}

let queue: Promise<void> = Promise.resolve();

export function withLibraryStore<T>(fn: (store: LibraryFile) => T | Promise<T>): Promise<T> {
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
