import {
  formatRelativeTime,
  type DashboardSummary,
  type LibraryActivity,
  type LibraryExport,
  type LibrarySearch,
  type LibraryTemplate,
  type LibraryTranscript,
  type NormalizedContent,
  type NormalizedCreator,
} from "@findscribe/shared";
import { withLibraryStore } from "@/lib/library/store";

function owned<T extends { userId: string }>(items: T[], userId: string) {
  return items.filter((item) => item.userId === userId);
}

function pushActivity(store: { activity: LibraryActivity[] }, item: LibraryActivity) {
  store.activity.unshift(item);
  store.activity = store.activity.filter((row) => row.userId === item.userId).slice(0, 40)
    .concat(store.activity.filter((row) => row.userId !== item.userId));
}

export async function saveContentSearch(input: {
  id: string;
  userId: string;
  platform: LibrarySearch["platform"];
  title: string;
  query: Record<string, unknown>;
  results: NormalizedContent[];
}): Promise<LibrarySearch> {
  return withLibraryStore((store) => {
    const existing = store.searches.find((row) => row.id === input.id);
    if (existing) return existing;
    const record: LibrarySearch = {
      id: input.id,
      userId: input.userId,
      kind: "content",
      platform: input.platform,
      title: input.title,
      query: input.query,
      resultCount: input.results.length,
      createdAt: new Date().toISOString(),
    };
    store.searches.unshift(record);
    store.searchPayloads[record.id] = input.results;
    pushActivity(store, {
      id: crypto.randomUUID(),
      userId: input.userId,
      title: input.title,
      kind: "search",
      href: `/app/viral-searches?search=${record.id}`,
      createdAt: record.createdAt,
    });
    return record;
  });
}

export async function saveCreatorSearch(input: {
  id: string;
  userId: string;
  platform: LibrarySearch["platform"];
  title: string;
  query: Record<string, unknown>;
  results: NormalizedCreator[];
}): Promise<LibrarySearch> {
  return withLibraryStore((store) => {
    const existing = store.searches.find((row) => row.id === input.id);
    if (existing) return existing;
    const record: LibrarySearch = {
      id: input.id,
      userId: input.userId,
      kind: "creators",
      platform: input.platform,
      title: input.title,
      query: input.query,
      resultCount: input.results.length,
      createdAt: new Date().toISOString(),
    };
    store.searches.unshift(record);
    store.searchPayloads[record.id] = input.results;
    pushActivity(store, {
      id: crypto.randomUUID(),
      userId: input.userId,
      title: input.title,
      kind: "search",
      href: `/app/viral-creators?search=${record.id}`,
      createdAt: record.createdAt,
    });
    return record;
  });
}

export async function getSearch<T = unknown>(id: string, userId: string) {
  return withLibraryStore((store) => {
    const record = store.searches.find((row) => row.id === id && row.userId === userId) ?? null;
    if (!record) return null;
    return { record, results: (store.searchPayloads[id] ?? []) as T[] };
  });
}

export async function saveTranscript(record: LibraryTranscript): Promise<LibraryTranscript> {
  return withLibraryStore((store) => {
    const existing = store.transcripts.find(
      (row) =>
        row.userId === record.userId &&
        row.ref?.provider === record.ref?.provider &&
        row.ref?.sourceId === record.ref?.sourceId &&
        Boolean(record.ref),
    );
    if (existing) return existing;
    store.transcripts.unshift(record);
    pushActivity(store, {
      id: crypto.randomUUID(),
      userId: record.userId,
      title: record.title,
      kind: "transcript",
      href: `/app/transcripts/${record.id}`,
      createdAt: record.createdAt,
    });
    return record;
  });
}

export async function getTranscript(id: string, userId: string) {
  return withLibraryStore(
    (store) => store.transcripts.find((row) => row.id === id && row.userId === userId) ?? null,
  );
}

export async function listTranscripts(userId: string) {
  return withLibraryStore((store) => owned(store.transcripts, userId));
}

export async function findTranscriptByRef(userId: string, provider: string, sourceId: string) {
  return withLibraryStore(
    (store) =>
      store.transcripts.find(
        (row) =>
          row.userId === userId && row.ref?.provider === provider && row.ref?.sourceId === sourceId,
      ) ?? null,
  );
}

export async function saveTemplate(record: LibraryTemplate): Promise<LibraryTemplate> {
  return withLibraryStore((store) => {
    const existing = store.templates.find((row) => row.id === record.id);
    if (existing) {
      Object.assign(existing, record);
      return existing;
    }
    store.templates.unshift(record);
    pushActivity(store, {
      id: crypto.randomUUID(),
      userId: record.userId,
      title: record.name,
      kind: "template",
      href: `/app/templates/${record.id}`,
      createdAt: record.createdAt,
    });
    return record;
  });
}

export async function getTemplate(id: string, userId: string) {
  return withLibraryStore(
    (store) => store.templates.find((row) => row.id === id && row.userId === userId) ?? null,
  );
}

export async function listTemplates(userId: string) {
  return withLibraryStore((store) => owned(store.templates, userId));
}

export async function saveExport(record: LibraryExport): Promise<LibraryExport> {
  return withLibraryStore((store) => {
    store.exports.unshift(record);
    return record;
  });
}

export async function getExport(id: string, userId: string) {
  return withLibraryStore(
    (store) => store.exports.find((row) => row.id === id && row.userId === userId) ?? null,
  );
}

export async function listExports(userId: string) {
  return withLibraryStore((store) => owned(store.exports, userId));
}

function hrefForActivity(
  store: { searches: LibrarySearch[] },
  item: LibraryActivity,
): string {
  if (item.kind !== "search" || item.href.includes("?search=")) return item.href;
  const matches = store.searches.filter(
    (row) => row.userId === item.userId && row.title === item.title,
  );
  const match =
    matches.find((row) => row.createdAt === item.createdAt) ?? matches[0];
  if (!match) return item.href;
  return match.kind === "creators"
    ? `/app/viral-creators?search=${match.id}`
    : `/app/viral-searches?search=${match.id}`;
}

function toActivityItems(
  store: { searches: LibrarySearch[]; activity: LibraryActivity[] },
  userId: string,
  limit?: number,
) {
  const rows = owned(store.activity, userId);
  const sliced = typeof limit === "number" ? rows.slice(0, limit) : rows;
  return sliced.map((item) => ({
    id: item.id,
    title: item.title,
    kind: item.kind,
    occurredAgo: formatRelativeTime(item.createdAt),
    href: hrefForActivity(store, item),
  }));
}

export async function listActivity(userId: string) {
  return withLibraryStore((store) => toActivityItems(store, userId));
}

export async function getDashboardSummary(userId: string): Promise<
  Pick<DashboardSummary, "recentActivity" | "savedTemplates">
> {
  return withLibraryStore((store) => {
    const templates = owned(store.templates, userId).slice(0, 6);
    return {
      recentActivity: toActivityItems(store, userId, 6),
      savedTemplates: templates.map((item) => ({
        id: item.id,
        name: item.name,
        href: `/app/templates/${item.id}`,
      })),
    };
  });
}
