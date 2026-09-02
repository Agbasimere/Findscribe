import type { CaptionCue, TranscriptSourceKind } from "./types";

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCharCode(Number.parseInt(dec, 10)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function cuesToPlainText(cues: CaptionCue[]): string {
  return cues
    .map((cue) => cue.text.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

type Json3Event = {
  tStartMs?: number;
  dDurationMs?: number;
  segs?: Array<{ utf8?: string }>;
};

export function parseYoutubeJson3(raw: string): CaptionCue[] {
  const parsed = JSON.parse(raw) as { events?: Json3Event[] };
  const cues: CaptionCue[] = [];
  for (const event of parsed.events ?? []) {
    const text = decodeHtmlEntities((event.segs ?? []).map((seg) => seg.utf8 ?? "").join(""));
    if (!text) continue;
    cues.push({
      startMs: event.tStartMs ?? 0,
      durationMs: event.dDurationMs ?? 0,
      text,
    });
  }
  return cues;
}

export function parseYoutubeSrv1Xml(raw: string): CaptionCue[] {
  const cues: CaptionCue[] = [];
  const pattern = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(raw))) {
    const attrs = match[1] ?? "";
    const start = Number.parseFloat(/start="([^"]+)"/.exec(attrs)?.[1] ?? "0");
    const dur = Number.parseFloat(/dur="([^"]+)"/.exec(attrs)?.[1] ?? "0");
    const inner = match[2] ?? "";
    const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, " ").replace(/\n+/g, " "));
    if (!text) continue;
    cues.push({
      startMs: Math.round(start * 1000),
      durationMs: Math.round(dur * 1000),
      text,
    });
  }
  return cues;
}

/** Android timedtext `format="3"` uses `<p t d>` in milliseconds, often with nested `<s>` runs. */
export function parseYoutubeTimedtextXml(raw: string): CaptionCue[] {
  const cues: CaptionCue[] = [];
  const pattern = /<p\b([^>]*)>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(raw))) {
    const attrs = match[1] ?? "";
    const startMs = Number.parseInt(/\bt="(\d+)"/.exec(attrs)?.[1] ?? "0", 10) || 0;
    const durationMs = Number.parseInt(/\bd="(\d+)"/.exec(attrs)?.[1] ?? "0", 10) || 0;
    const inner = match[2] ?? "";
    const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, " ").replace(/\n+/g, " "));
    if (!text) continue;
    cues.push({ startMs, durationMs, text });
  }
  return cues.length > 0 ? cues : parseYoutubeSrv1Xml(raw);
}

export function parseTimedtextTrackList(raw: string): Array<{ lang: string; name: string; kind: string }> {
  const tracks: Array<{ lang: string; name: string; kind: string }> = [];
  const pattern = /<track\b([^>]*)\/?>/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(raw))) {
    const attrs = match[1] ?? "";
    const lang = /lang_code="([^"]+)"/.exec(attrs)?.[1] ?? "";
    const name = /name="([^"]*)"/.exec(attrs)?.[1] ?? "";
    const kind = /kind="([^"]*)"/.exec(attrs)?.[1] ?? "";
    if (lang) tracks.push({ lang, name, kind });
  }
  return tracks;
}

function parseTimestampToMs(value: string): number {
  const parts = value.trim().replace(",", ".").split(":");
  if (parts.length === 3) {
    const [h, m, s] = parts;
    const hours = Number.parseInt(h ?? "0", 10);
    const minutes = Number.parseInt(m ?? "0", 10);
    const seconds = Number.parseFloat(s ?? "0");
    return hours * 3600_000 + minutes * 60_000 + Math.round(seconds * 1000);
  }
  if (parts.length === 2) {
    const minutes = Number.parseInt(parts[0] ?? "0", 10);
    const seconds = Number.parseFloat(parts[1] ?? "0");
    return minutes * 60_000 + Math.round(seconds * 1000);
  }
  return 0;
}

export function parseSrt(raw: string): CaptionCue[] {
  const blocks = raw.replace(/\r/g, "").split(/\n\n+/);
  const cues: CaptionCue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").filter((line) => line.trim().length > 0);
    const timeIndex = lines.findIndex((line) => line.includes("-->"));
    if (timeIndex < 0) continue;
    const timed = lines[timeIndex] ?? "";
    const [startRaw, endRaw] = timed.split("-->").map((part) => part.trim());
    const startMs = parseTimestampToMs(startRaw ?? "0");
    const endMs = parseTimestampToMs(endRaw ?? "0");
    const text = decodeHtmlEntities(lines.slice(timeIndex + 1).join(" "));
    if (!text) continue;
    cues.push({ startMs, durationMs: Math.max(0, endMs - startMs), text });
  }
  return cues;
}

export function parseVtt(raw: string): CaptionCue[] {
  const withoutHeader = raw.replace(/\r/g, "").replace(/^WEBVTT[^\n]*\n+/i, "");
  return parseSrt(withoutHeader);
}

export function detectCaptionKind(filename: string, text: string): TranscriptSourceKind {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".vtt") || text.trim().startsWith("WEBVTT")) return "upload_vtt";
  if (lower.endsWith(".srt")) return "upload_srt";
  return "paste";
}

export function parseCaptionFile(filename: string, text: string): CaptionCue[] {
  const kind = detectCaptionKind(filename, text);
  if (kind === "upload_vtt") return parseVtt(text);
  if (kind === "upload_srt") return parseSrt(text);
  return [
    {
      startMs: 0,
      durationMs: 0,
      text: text.replace(/\s+/g, " ").trim(),
    },
  ];
}
