import { describe, expect, it } from "vitest";
import { parseYoutubeJson3, parseYoutubeSrv1Xml, parseYoutubeTimedtextXml } from "./captions";

describe("youtube caption parsers", () => {
  it("parses json3 events", () => {
    const cues = parseYoutubeJson3(
      JSON.stringify({
        events: [
          { tStartMs: 4220, dDurationMs: 1180, segs: [{ utf8: "This is a 3." }] },
          { tStartMs: 5400, dDurationMs: 800, segs: [{ utf8: "Hello " }, { utf8: "world" }] },
        ],
      }),
    );
    expect(cues).toEqual([
      { startMs: 4220, durationMs: 1180, text: "This is a 3." },
      { startMs: 5400, durationMs: 800, text: "Hello world" },
    ]);
  });

  it("parses srv1 transcript xml", () => {
    const cues = parseYoutubeSrv1Xml(
      `<transcript><text start="4.22" dur="1.18">This is a 3.</text></transcript>`,
    );
    expect(cues[0]).toEqual({ startMs: 4220, durationMs: 1180, text: "This is a 3." });
  });

  it("parses android timedtext format 3", () => {
    const cues = parseYoutubeTimedtextXml(
      `<?xml version="1.0"?><timedtext format="3"><body><p t="4220" d="1180"><s>This is a 3.</s></p></body></timedtext>`,
    );
    expect(cues[0]).toEqual({ startMs: 4220, durationMs: 1180, text: "This is a 3." });
  });
});
