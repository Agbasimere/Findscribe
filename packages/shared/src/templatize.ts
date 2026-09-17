import type { CaptionCue, TemplateSchema } from "./types";
import { cuesToPlainText } from "./captions";

const TECHNIQUE_RULES: Array<{ test: RegExp; label: string }> = [
  { test: /\?/, label: "Question hook" },
  { test: /\b(secret|mistake|wrong|stop|don't|never)\b/i, label: "Pattern interrupt" },
  { test: /\b(\d+|\$\d)/, label: "Specific number or dollar amount" },
  { test: /\byou\b/i, label: "Direct address" },
  { test: /\b(here'?s how|step|first|then|finally)\b/i, label: "List / how-to structure" },
  { test: /\b(wait|but|actually|instead)\b/i, label: "Twist / reframe" },
];

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function excerpt(text: string, max = 280): string {
  if (text.length <= max) return text;
  const sliced = text.slice(0, max);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function blankify(text: string): { script: string; blanks: Record<string, string> } {
  const blanks: Record<string, string> = {};
  let index = 1;
  const script = text.replace(
    /(\$\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?(?:\s?(?:k|m|%|months?|days?|weeks?))?|\b(?:AI|SaaS|TikTok|Instagram|YouTube|Facebook)\b)/gi,
    (match) => {
      const key = `blank${index}`;
      blanks[key] = match;
      index += 1;
      return `[${match}]`;
    },
  );
  return { script, blanks };
}

export function buildTemplateFromTranscript(input: {
  title?: string;
  text?: string;
  cues?: CaptionCue[];
}): { schema: TemplateSchema; blanks: Record<string, string> } {
  const text = (input.text?.trim() || cuesToPlainText(input.cues ?? [])).trim();
  const parts = sentencesOf(text);
  const verbalHook = parts[0] ?? input.title ?? "Open with the pain point in the first sentence.";
  const second = parts[1];
  const closing = parts.length > 2 ? parts[parts.length - 1] : undefined;
  const { script, blanks } = blankify(text.length > 0 ? excerpt(text, 900) : verbalHook);

  const thirds = Math.max(1, Math.ceil(parts.length / 3));
  const intro = parts.slice(0, thirds).join(" ");
  const middle = parts.slice(thirds, thirds * 2).join(" ");
  const end = parts.slice(thirds * 2).join(" ");

  const techniques = TECHNIQUE_RULES.filter((rule) => rule.test.test(text)).map((rule) => rule.label);
  if (techniques.length === 0) techniques.push("Talking-head caption structure");

  const schema: TemplateSchema = {
    summary: excerpt(text || `${input.title ?? "Untitled"} — add a transcript to fill this in.`, 420),
    visualHook:
      "Captions-only pass: treat the first on-screen line as the visual hook. Full visual analysis needs a later vision model.",
    verbalHook,
    writtenHook: excerpt(verbalHook, 160),
    contentStructure: [
      intro ? `Open: ${excerpt(intro, 180)}` : "Open with a specific pain or promise.",
      middle ? `Build: ${excerpt(middle, 180)}` : "Deliver the mechanism or steps.",
      end || closing ? `Close: ${excerpt(end || closing || "", 180)}` : "Close with a save / follow prompt.",
    ],
    viralTechniques: techniques,
    fillInBlankScript: script,
  };

  return { schema, blanks };
}

export function blanksFromFillInScript(script: string): Record<string, string> {
  const blanks: Record<string, string> = {};
  let index = 1;
  for (const match of script.matchAll(/\[([^\]\n]{1,80})\]/g)) {
    const value = match[1]?.trim();
    if (!value) continue;
    blanks[`blank${index}`] = value;
    index += 1;
  }
  return blanks;
}

export function overlayFromCues(cues: CaptionCue[], fallback: string): string {
  const first = cues.find((cue) => cue.text.trim().length > 0)?.text.trim();
  if (!first) return fallback;
  return excerpt(first, 48).replace(/…$/, "");
}

export function estimateWordsPerMinute(cues: CaptionCue[], text: string): number | null {
  const words = text.split(/\s+/).filter(Boolean).length;
  const last = cues[cues.length - 1];
  const durationMs = last ? last.startMs + last.durationMs : 0;
  if (words < 8 || durationMs < 5_000) return null;
  return Math.round((words / durationMs) * 60_000);
}
