/**
 * Public TikTok video URL parsing.
 *
 * P0 scope is public video URLs (see providers/tiktok/README.md).
 * Profile-only and photo URLs are rejected as INVALID up front; unknown
 * URLs are rejected here too, and non-public content surfaces later as
 * NOT_FOUND from oEmbed.
 */

const TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
]);

const SHORT_HOSTS = new Set([
  "vm.tiktok.com",
  "www.vm.tiktok.com",
  "vt.tiktok.com",
  "www.vt.tiktok.com",
]);

const HANDLE_PATTERN = /^[a-zA-Z0-9_.]{1,24}$/;
const VIDEO_ID_PATTERN = /^\d{5,32}$/;

export type ParsedTiktokVideoUrl =
  | { kind: "content"; sourceId: string }
  | { kind: "shortlink"; url: string };

function canonicalVideoUrl(handle: string, videoId: string): string {
  return `https://www.tiktok.com/@${handle}/video/${videoId}`;
}

export function isTiktokHost(hostname: string): boolean {
  return TIKTOK_HOSTS.has(hostname.toLowerCase());
}

export function isTiktokShortHost(hostname: string): boolean {
  return SHORT_HOSTS.has(hostname.toLowerCase());
}

export function parseTiktokVideoUrl(raw: string): ParsedTiktokVideoUrl | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();

  if (isTiktokShortHost(host)) {
    const path = url.pathname.replace(/\/+$/, "");
    if (path.length <= 1) return null;
    return { kind: "shortlink", url: `https://${host.replace(/^www\./, "")}${path}` };
  }

  if (!isTiktokHost(host)) return null;

  const parts = url.pathname.split("/").filter(Boolean);

  // /@<user>/video/<id>
  if (parts.length >= 3 && (parts[0] ?? "").startsWith("@") && parts[1] === "video") {
    const handle = (parts[0] ?? "").slice(1);
    const videoId = (parts[2] ?? "").split("?")[0] ?? "";
    if (!HANDLE_PATTERN.test(handle)) return null;
    if (!VIDEO_ID_PATTERN.test(videoId)) return null;
    return { kind: "content", sourceId: canonicalVideoUrl(handle, videoId) };
  }

  // /embed/v2/<id> — no handle on this form, so it cannot become a canonical
  // watch URL without scraping. Reject with INVALID upstream.
  // /@<user> (profile) and /@<user>/photo/<id> are P0 out of scope.
  return null;
}
