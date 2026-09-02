import type { ContentCard, NormalizedContent } from "./types";

export function parseCountInput(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().toLowerCase().replace(/,/g, "").replace(/\s+/g, "");
  if (!trimmed) return undefined;
  const match = trimmed.match(/^(\d+(?:\.\d+)?)([kmb])?$/);
  if (!match) {
    const asInt = Number.parseInt(trimmed, 10);
    return Number.isFinite(asInt) && asInt >= 0 ? asInt : undefined;
  }
  const value = Number.parseFloat(match[1] ?? "0");
  const suffix = match[2];
  const multiplier = suffix === "k" ? 1_000 : suffix === "m" ? 1_000_000 : suffix === "b" ? 1_000_000_000 : 1;
  return Math.round(value * multiplier);
}

/** Pull a like/comment count out of YouTube accessibility or factoid text. */
export function parseEngagementLabel(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const text = raw.replace(/\u00a0/g, " ").trim();
  if (/dislike/i.test(text)) return undefined;
  const along = /along with\s+([\d,.]+)\s+other/i.exec(text);
  if (along?.[1]) return parseCountInput(along[1]);
  const compact = /([\d,.]+(?:\.\d+)?\s*[kmb]?)\s+(likes?|comments?)\b/i.exec(text);
  if (compact?.[1]) return parseCountInput(compact[1].replace(/\s+/g, ""));
  return undefined;
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  if (value < 1000) return String(Math.round(value));
  const units = [
    { size: 1_000_000_000, suffix: "B" },
    { size: 1_000_000, suffix: "M" },
    { size: 1_000, suffix: "K" },
  ];
  for (const unit of units) {
    if (value >= unit.size) {
      const scaled = value / unit.size;
      const digits = scaled >= 10 ? 0 : 1;
      const text = scaled.toFixed(digits).replace(/\.0$/, "");
      return `${text}${unit.suffix}`;
    }
  }
  return String(Math.round(value));
}

/** Parse YouTube ISO-8601 durations such as PT1H2M3S. */
export function parseIsoDurationSeconds(iso: string | undefined): number {
  if (!iso) return 0;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i);
  if (!match) return 0;
  const hours = Number.parseInt(match[1] ?? "0", 10);
  const minutes = Number.parseInt(match[2] ?? "0", 10);
  const seconds = Number.parseInt(match[3] ?? "0", 10);
  return hours * 3600 + minutes * 60 + seconds;
}

export function formatDurationLabel(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "Just now";
  const diffMs = Math.max(0, now - then);
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 14) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 8) return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString();
}

export function contentToCard(content: NormalizedContent): ContentCard {
  return {
    id: `${content.ref.provider}:${content.ref.sourceId}`,
    ref: content.ref,
    title: content.title,
    creatorHandle: content.creator.handle,
    creatorAvatarUrl: content.creator.avatarUrl,
    thumbnailUrl: content.thumbnailUrl,
    durationLabel: formatDurationLabel(content.durationSeconds),
    viewsLabel: formatCompactNumber(content.viewCount),
    likesLabel: formatCompactNumber(content.likeCount),
    commentsLabel: formatCompactNumber(content.commentCount),
    verified: content.creator.verified,
    href: `/app/transcribe?video=${encodeURIComponent(content.ref.sourceId)}&platform=${content.ref.provider}`,
  };
}
