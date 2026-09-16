import type {
  LibraryActivity,
  LibraryExport,
  LibrarySearch,
  LibraryTemplate,
  LibraryTranscript,
} from "@findscribe/shared";
import { readJsonStore, writeJsonStore } from "@/lib/json-store";

export type LibraryFile = {
  searches: LibrarySearch[];
  searchPayloads: Record<string, unknown[]>;
  transcripts: LibraryTranscript[];
  templates: LibraryTemplate[];
  exports: LibraryExport[];
  activity: LibraryActivity[];
};

const STORE_PATH = ".data/library.json";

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

async function readStore(): Promise<LibraryFile> {
  return readJsonStore<LibraryFile>(STORE_PATH, emptyLibrary());
}

async function writeStore(store: LibraryFile) {
  await writeJsonStore(STORE_PATH, store);
}

let queue: Promise<void> = Promise.resolve();

export function withLibraryStore<T>(
  fn: (store: LibraryFile) => T | Promise<T>,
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
