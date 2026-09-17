import { describe, expect, it } from "vitest";
import {
  parseCountInput,
  parseEngagementLabel,
  formatCompactNumber,
  parseIsoDurationSeconds,
  formatDurationLabel,
} from "./format";
import { publishedAfterIso } from "./date-range";
import { parseYoutubeUrl } from "./youtube-url";
import {
  parseYoutubeJson3,
  parseYoutubeSrv1Xml,
  parseSrt,
  parseVtt,
  parseTimedtextTrackList,
  cuesToPlainText,
} from "./captions";
import { blanksFromFillInScript, buildTemplateFromTranscript } from "./templatize";
import { providerSupports, unsupportedProviderMessage } from "./providers";

describe("format helpers", () => {
  it("parses compact count inputs", () => {
    expect(parseCountInput("100,000")).toBe(100000);
    expect(parseCountInput("10k")).toBe(10000);
    expect(parseCountInput("1.2M")).toBe(1_200_000);
    expect(parseCountInput("")).toBeUndefined();
  });

  it("parses YouTube like/comment accessibility labels", () => {
    expect(parseEngagementLabel("like this video along with 95,432 other people")).toBe(95432);
    expect(parseEngagementLabel("95K likes")).toBe(95_000);
    expect(parseEngagementLabel("1.2M comments")).toBe(1_200_000);
    expect(parseEngagementLabel("dislike this video along with 12 other people")).toBeUndefined();
  });

  it("formats compact numbers and ISO durations", () => {
    expect(formatCompactNumber(1200)).toBe("1.2K");
    expect(formatCompactNumber(1_200_000)).toBe("1.2M");
    expect(parseIsoDurationSeconds("PT1H2M3S")).toBe(3723);
    expect(formatDurationLabel(62)).toBe("1:02");
  });
});

describe("date range", () => {
  it("computes publishedAfter from a preset", () => {
    const now = new Date("2026-09-01T00:00:00.000Z");
    expect(publishedAfterIso("past_week", now)).toBe("2026-08-25T00:00:00.000Z");
  });
});

describe("youtube urls", () => {
  it("parses watch, short, and channel URLs", () => {
    expect(parseYoutubeUrl("https://www.youtube.com/watch?v=dQw4w9wgGcQ")?.sourceId).toBe(
      "dQw4w9wgGcQ",
    );
    expect(parseYoutubeUrl("https://youtu.be/dQw4w9wgGcQ")?.kind).toBe("content");
    expect(parseYoutubeUrl("https://www.youtube.com/@veritasium")?.kind).toBe("creator");
    expect(parseYoutubeUrl("https://www.youtube.com/channel/UC123")?.sourceId).toBe("UC123");
    expect(parseYoutubeUrl("https://example.com/watch?v=nope")).toBeNull();
  });
});

describe("captions", () => {
  it("parses json3, srv1, srt and vtt", () => {
    const json3 = parseYoutubeJson3(
      JSON.stringify({
        events: [
          { tStartMs: 0, dDurationMs: 1500, segs: [{ utf8: "Hello" }, { utf8: " world" }] },
          { tStartMs: 1500 },
        ],
      }),
    );
    expect(json3[0]?.text).toBe("Hello world");

    const xml = parseYoutubeSrv1Xml(
      `<transcript><text start="1.5" dur="2">It&#39;s &amp; working</text></transcript>`,
    );
    expect(xml[0]).toEqual({ startMs: 1500, durationMs: 2000, text: "It's & working" });

    const srt = parseSrt(`1\n00:00:00,000 --> 00:00:01,500\nFirst line\n\n2\n00:00:01,500 --> 00:00:03,000\nSecond`);
    expect(cuesToPlainText(srt)).toBe("First line Second");

    const vtt = parseVtt(`WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nHi`);
    expect(vtt[0]?.text).toBe("Hi");

    expect(parseTimedtextTrackList(`<track lang_code="en" name="English" />`)[0]?.lang).toBe("en");
  });
});

describe("templatize heuristics", () => {
  it("builds a fill-in-the-blank schema without an LLM", () => {
    const { schema, blanks } = buildTemplateFromTranscript({
      title: "Offer video",
      text: "If you're stuck at $2k a month, you are making a mistake. Here is how I scaled with AI. Follow for the rest.",
    });
    expect(schema.verbalHook.startsWith("If you're stuck")).toBe(true);
    expect(schema.viralTechniques.length).toBeGreaterThan(0);
    expect(schema.fillInBlankScript.includes("[")).toBe(true);
    expect(Object.keys(blanks).length).toBeGreaterThan(0);
  });

  it("extracts bracketed blanks from a fill-in script", () => {
    const blanks = blanksFromFillInScript("Hook [personal finance] with [$10k] in [30 days].");
    expect(blanks).toEqual({
      blank1: "personal finance",
      blank2: "$10k",
      blank3: "30 days",
    });
  });
});

describe("provider capabilities", () => {
  it("gates non-YouTube platforms", () => {
    expect(providerSupports("youtube", "searchContent")).toBe(true);
    expect(providerSupports("tiktok", "searchContent")).toBe(false);
    expect(unsupportedProviderMessage("tiktok")).toMatch(/YouTube/);
  });
});
