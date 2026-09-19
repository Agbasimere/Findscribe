/**
 * Public Facebook video URL parsing.
 *
 * P0 scope is public Page / public video URLs (see providers/facebook/README.md).
 * Personal-profile URLs are rejected as INVALID up front; other unknown URLs are
 * rejected here too, and non-public content surfaces later as NOT_FOUND from Graph.
 */

const FACEBOOK_HOSTS = new Set(["facebook.com", "www.facebook.com", "m.facebook.com", "web.facebook.com"]);
const SHORT_HOSTS = new Set(["fb.watch", "www.fb.watch", "m.fb.watch"]);

const PROFILE_URL = /facebook\.com\/(profile\.php|people)\b/i;

export type ParsedFacebookVideoUrl =
  | { kind: "content"; sourceId: string }
  | { kind: "shortlink"; url: string };

function canonicalHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\.|^m\./, "");
}

function isFacebookHost(hostname: string): boolean {
  return FACEBOOK_HOSTS.has(hostname.toLowerCase()) || canonicalHost(hostname) === "facebook.com";
}

function isShortHost(hostname: string): boolean {
  return SHORT_HOSTS.has(hostname.toLowerCase());
}

/** Strip tracking noise (fbsclid, rdid, etc.) while keeping the `v` id on /watch URLs. */
function cleanSearch(search: string): string {
  const params = new URLSearchParams(search);
  for (const key of [...params.keys()]) {
    if (key !== "v") params.delete(key);
  }
  const cleaned = params.toString();
  return cleaned ? `?${cleaned}` : "";
}

function joinUrl(pathname: string, search: string): string {
  return `https://www.facebook.com${pathname === "/" ? "/" : pathname}${search}`;
}

export function isPersonalProfileUrl(url: string): boolean {
  return PROFILE_URL.test(url);
}

export function parseFacebookVideoUrl(raw: string): ParsedFacebookVideoUrl | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (isShortHost(url.hostname)) {
    const path = url.pathname.replace(/\/+$/, "");
    if (path.length <= 1) return null;
    return { kind: "shortlink", url: `https://fb.watch${path}` };
  }

  if (!isFacebookHost(url.hostname)) return null;

  // Reject personal-profile URLs with a clear rule.
  if (isPersonalProfileUrl(trimmed)) return null;

  const path = url.pathname.replace(/\/+$/, "");

  // /watch/?v=<id> or /watch?v=<id>
  if (path === "/watch") {
    const v = url.searchParams.get("v");
    if (!v || !/^\d+$/.test(v)) return null;
    return { kind: "content", sourceId: joinUrl("/watch/", `?v=${v}`) };
  }

  // /reel/<id> or /<page>/reel/<id>
  const reel = path.match(/^(?:\/[^/]+)?\/reel\/(\d+)$/);
  if (reel) {
    return { kind: "content", sourceId: joinUrl(`/reel/${reel[1]}`, "") };
  }

  // /<page>/videos/<slug-or-id>(/<id>) — require at least two segments after the page.
  const videos = path.match(/^\/[^/]+\/videos\/[^/]+(?:\/[^/]+)?$/);
  if (videos) {
    return { kind: "content", sourceId: joinUrl(path, cleanSearch(url.search)) };
  }

  return null;
}
