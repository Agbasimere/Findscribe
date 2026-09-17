import type { NormalizedContent } from "./types";

const INDIC_OR_RTL =
  /[\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/g;
const LATIN = /[A-Za-z]/g;
const LOCAL_AUDIO = /^(hi|ur|pa|bn|ta|te|ml|mr|gu|kn|or|as|ne|sd|ps|fa|ar)([-_]|$)/i;
const ENGLISH_AUDIO = /^en([-_]|$)/i;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isLatinSearchQuery(keywords: string) {
  const latin = keywords.match(LATIN)?.length ?? 0;
  const local = keywords.match(INDIC_OR_RTL)?.length ?? 0;
  return latin >= 2 && local === 0;
}

function scriptRatio(title: string) {
  const latin = title.match(LATIN)?.length ?? 0;
  const local = title.match(INDIC_OR_RTL)?.length ?? 0;
  const total = latin + local;
  return {
    latin,
    local,
    localShare: total === 0 ? 0 : local / total,
  };
}

function queryTokens(keywords: string) {
  return keywords
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter((token) => token.length >= 2);
}

function tokenScore(title: string, tokens: string[]) {
  if (tokens.length === 0) return 0.5;
  const haystack = title.toLowerCase();
  const hits = tokens.filter((token) => haystack.includes(token)).length;
  return hits / tokens.length;
}

function languagePenalty(item: NormalizedContent, preferEnglish: boolean) {
  if (!preferEnglish) return { drop: false, boost: 1 };
  const audio = item.language?.trim() ?? "";
  const { localShare, latin } = scriptRatio(item.title);
  if (localShare > 0.3 || LOCAL_AUDIO.test(audio)) return { drop: true, boost: 0 };
  if (ENGLISH_AUDIO.test(audio) || (latin >= 8 && localShare === 0)) return { drop: false, boost: 1.2 };
  return { drop: false, boost: 1 };
}

function qualityScore(item: NormalizedContent, tokens: string[], apiIndex: number, pool: number, now: number) {
  const views = Math.max(item.viewCount, 0);
  const likes = Math.max(item.likeCount, 0);
  const comments = Math.max(item.commentCount, 0);
  const engagement = views > 0 ? (likes + comments * 2) / views : 0;
  const published = Date.parse(item.publishedAt);
  const ageDays = Number.isFinite(published) ? Math.max((now - published) / DAY_MS, 0.4) : 30;
  const thinAudience = views < 8_000 ? 0.55 : 1;
  return (
    (tokenScore(item.title, tokens) * 2.2 +
      Math.log10(views + 10) * 0.42 +
      Math.min(engagement * 45, 1.3) +
      0.35 / (1 + ageDays / 50) +
      (1 - apiIndex / Math.max(pool, 1)) * 0.45) *
    thinAudience
  );
}

export function pickYoutubeSearchResults(
  items: NormalizedContent[],
  options: { keywords: string; limit: number; preferEnglish?: boolean; now?: number },
) {
  const limit = Math.max(options.limit, 0);
  if (limit === 0 || items.length === 0) return [];
  const preferEnglish = options.preferEnglish ?? isLatinSearchQuery(options.keywords);
  const tokens = queryTokens(options.keywords);
  const now = options.now ?? Date.now();

  const scored = items.map((item, index) => {
    const language = languagePenalty(item, preferEnglish);
    return {
      item,
      channelId: item.creator.ref.sourceId || item.creator.handle,
      drop: language.drop,
      score: qualityScore(item, tokens, index, items.length, now) * language.boost,
    };
  });

  const kept = scored.filter((row) => !row.drop && row.score >= 0);
  const usable = kept.length > 0 ? kept : scored;
  const established = usable.filter((row) => row.item.viewCount >= 8_000);
  const pool = established.length >= Math.min(limit, 4) ? established : usable;
  pool.sort((a, b) => b.score - a.score);

  const picked: NormalizedContent[] = [];
  const used = new Set<string>();
  const perChannel = new Map<string, number>();

  function take(maxPerChannel: number) {
    for (const row of pool) {
      if (picked.length >= limit) return;
      if (used.has(row.item.ref.sourceId)) continue;
      const count = perChannel.get(row.channelId) ?? 0;
      if (count >= maxPerChannel) continue;
      used.add(row.item.ref.sourceId);
      perChannel.set(row.channelId, count + 1);
      picked.push(row.item);
    }
  }

  take(1);
  take(2);
  return picked;
}
