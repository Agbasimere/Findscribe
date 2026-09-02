import {
  parseCaptionFile,
  parseTimedtextTrackList,
  parseYoutubeJson3,
  parseYoutubeSrv1Xml,
  parseYoutubeTimedtextXml,
  type CaptionCue,
} from "@findscribe/shared";
import { ProviderError } from "@/lib/providers/types";
import type { CaptionResult } from "@/lib/providers/types";
import {
  innertubePlayerCaptionTracks,
  innertubeTranscriptCues,
  innertubeWatchPageCaptions,
  type InnertubeCaptionTrack,
} from "@/lib/providers/youtube/innertube";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

const INVIDIOUS_HOSTS = ["https://inv.nadeko.net"];

function needsPoToken(url: string) {
  return /[?&]exp=xpe(?:&|$)/i.test(url);
}

function withCaptionFmt(url: string, fmt: string) {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("fmt");
    parsed.searchParams.set("fmt", fmt);
    return parsed.toString();
  } catch {
    const stripped = url
      .replace(/([?&])fmt=[^&]*/g, "$1")
      .replace(/[?&]$/, "")
      .replace(/\?&/, "?")
      .replace(/&&/g, "&");
    return `${stripped}${stripped.includes("?") ? "&" : "?"}fmt=${fmt}`;
  }
}

async function fetchText(url: string, cookie?: string, timeoutMs = 8000): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": BROWSER_UA,
      "Accept-Language": "en-US,en;q=0.9",
      Accept: "application/json, text/xml, application/xml, text/vtt, */*",
      Referer: "https://www.youtube.com/",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`Caption request failed (${response.status}).`);
  }
  return response.text();
}

function parseCaptionBody(body: string) {
  const trimmed = body.trim();
  if (!trimmed) return [] as CaptionCue[];
  if (trimmed.startsWith("{")) return parseYoutubeJson3(trimmed);
  if (trimmed.startsWith("WEBVTT") || (trimmed.includes("-->") && !trimmed.includes("<timedtext"))) {
    return parseCaptionFile("captions.vtt", trimmed);
  }
  if (trimmed.includes("<timedtext") || /<p\b[^>]*\bt="/.test(trimmed)) {
    return parseYoutubeTimedtextXml(trimmed);
  }
  return parseYoutubeSrv1Xml(trimmed);
}

function decodeCaptionUrl(url: string) {
  return url.replace(/&amp;/g, "&");
}

function pickTrack<T extends { languageCode?: string; lang?: string; kind?: string; label?: string }>(
  tracks: T[],
): T | undefined {
  const langOf = (track: T) => (track.languageCode ?? track.lang ?? "").toLowerCase();
  const auto = (track: T) => /auto/i.test(track.kind ?? "") || /auto/i.test(track.label ?? "");
  return (
    tracks.find((track) => langOf(track).startsWith("en") && !auto(track)) ??
    tracks.find((track) => langOf(track).startsWith("en")) ??
    tracks[0]
  );
}

async function cuesFromUrl(url: string, cookie?: string, allowPoToken = false): Promise<CaptionCue[]> {
  if (!allowPoToken && needsPoToken(url)) return [];
  const decoded = decodeCaptionUrl(url);
  const variants = [withCaptionFmt(decoded, "json3"), withCaptionFmt(decoded, "srv1"), decoded];
  const seen = new Set<string>();
  for (const variant of variants) {
    if (seen.has(variant)) continue;
    seen.add(variant);
    try {
      const body = await fetchText(variant, cookie);
      const cues = parseCaptionBody(body);
      if (cues.length > 0) return cues;
    } catch {
      continue;
    }
  }
  return [];
}

async function fromPlayerClients(videoId: string): Promise<CaptionResult | null> {
  const tracks = await innertubePlayerCaptionTracks(videoId);
  if (tracks.length === 0) return null;
  const preferred = pickTrack(tracks);
  if (!preferred) return null;
  const cues = await cuesFromUrl(preferred.baseUrl, undefined, true);
  return cues.length > 0 ? { language: preferred.languageCode, cues } : null;
}

async function fromTimedtextList(videoId: string, cookie?: string): Promise<CaptionResult | null> {
  const listed = await fetchText(
    `https://www.youtube.com/api/timedtext?type=list&v=${encodeURIComponent(videoId)}`,
    cookie,
  )
    .then((xml) => parseTimedtextTrackList(xml))
    .catch(() => [] as ReturnType<typeof parseTimedtextTrackList>);
  const preferred = pickTrack(listed);
  const attempts: Array<{ lang: string; kind?: string }> = [
    ...(preferred ? [{ lang: preferred.lang, kind: preferred.kind }] : []),
    { lang: "en", kind: "" },
    { lang: "en", kind: "asr" },
  ];
  const seen = new Set<string>();
  for (const track of attempts) {
    const key = `${track.lang}:${track.kind ?? ""}`;
    if (!track.lang || seen.has(key)) continue;
    seen.add(key);
    const kindBit = track.kind ? `&kind=${encodeURIComponent(track.kind)}` : "";
    const cues = await cuesFromUrl(
      `https://www.youtube.com/api/timedtext?v=${encodeURIComponent(videoId)}&lang=${encodeURIComponent(track.lang)}${kindBit}`,
      cookie,
    );
    if (cues.length > 0) return { language: track.lang, cues };
  }
  return null;
}

async function fromWatchPage(videoId: string): Promise<{ result: CaptionResult | null; hadTracks: boolean }> {
  try {
    const { tracks, cookie } = await innertubeWatchPageCaptions(videoId);
    if (tracks.length === 0) return { result: null, hadTracks: false };
    const unlocked = tracks.filter((track) => !needsPoToken(track.baseUrl));
    const preferred = pickTrack(unlocked.length > 0 ? unlocked : tracks) as InnertubeCaptionTrack | undefined;
    if (!preferred) return { result: null, hadTracks: true };
    const cues = await cuesFromUrl(preferred.baseUrl, cookie);
    return {
      result: cues.length > 0 ? { language: preferred.languageCode, cues } : null,
      hadTracks: true,
    };
  } catch {
    return { result: null, hadTracks: false };
  }
}

async function fromInnertubeTranscript(videoId: string): Promise<CaptionResult | null> {
  const cues = await innertubeTranscriptCues(videoId);
  if (cues.length === 0) return null;
  return { language: "en", cues };
}

async function fromInvidious(videoId: string): Promise<CaptionResult | null> {
  for (const host of INVIDIOUS_HOSTS) {
    try {
      const listRes = await fetch(`${host}/api/v1/captions/${encodeURIComponent(videoId)}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!listRes.ok) continue;
      const payload = (await listRes.json()) as {
        captions?: Array<{ label?: string; languageCode?: string; url?: string }>;
      };
      const preferred = pickTrack(payload.captions ?? []);
      if (!preferred?.url) continue;
      const captionUrl = preferred.url.startsWith("http") ? preferred.url : `${host}${preferred.url}`;
      const body = await fetchText(captionUrl, undefined, 8000);
      const cues = parseCaptionBody(body);
      if (cues.length > 0) return { language: preferred.languageCode || "en", cues };
    } catch {
      continue;
    }
  }
  return null;
}

export async function fetchYoutubeCaptions(videoId: string): Promise<CaptionResult> {
  const player = await fromPlayerClients(videoId);
  if (player) return player;
  const watch = await fromWatchPage(videoId);
  if (watch.result) return watch.result;
  const timed = await fromTimedtextList(videoId);
  if (timed) return timed;
  const transcript = await fromInnertubeTranscript(videoId);
  if (transcript) return transcript;
  const proxy = await fromInvidious(videoId);
  if (proxy) return proxy;
  throw new ProviderError(
    watch.hadTracks
      ? "YouTube listed captions for this video but blocked the caption file download. Paste a transcript, upload an SRT/VTT, or add a speech-to-text key later."
      : "This video has no public captions. Paste a transcript, upload an SRT/VTT, or add a speech-to-text key later for audio-only videos.",
    "NO_CAPTIONS",
    409,
  );
}
