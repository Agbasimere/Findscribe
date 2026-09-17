import {
  blanksFromFillInScript,
  buildTemplateFromTranscript,
  templateSchema,
  type TemplateEngine,
  type TemplateSchema,
} from "@findscribe/shared";
import { geminiApiKey } from "@/lib/ai/config";
import { AiError } from "@/lib/ai/errors";
import { geminiGenerateJson } from "@/lib/ai/gemini";

const MAX_TRANSCRIPT_CHARS = 28_000;

const TEMPLATE_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" },
    visualHook: { type: "STRING" },
    verbalHook: { type: "STRING" },
    writtenHook: { type: "STRING" },
    contentStructure: { type: "ARRAY", items: { type: "STRING" } },
    viralTechniques: { type: "ARRAY", items: { type: "STRING" } },
    fillInBlankScript: { type: "STRING" },
  },
  required: [
    "summary",
    "visualHook",
    "verbalHook",
    "writtenHook",
    "contentStructure",
    "viralTechniques",
    "fillInBlankScript",
  ],
} as const;

const SYSTEM_PROMPT = `You are FindScribe's YouTube template engine.
Turn a YouTube transcript into a reusable viral template for another creator in the same niche.

Rules:
- The source is a YouTube transcript. Captions may be messy, auto-generated, or missing punctuation. Reconstruct spoken structure. Drop caption artifacts like [Music], [Applause], or [Laughter].
- summary: 1–2 sentences on what the video teaches, sells, or proves.
- visualHook: what the viewer should SEE in the first 1–2 seconds (on-screen text, gesture, setting). Infer from spoken content if visuals are not described.
- verbalHook: the spoken opening, tightened, still in the creator's voice.
- writtenHook: first-frame on-screen text. Short.
- contentStructure: 4–6 beat labels (Hook, Problem, Proof, Offer, CTA, and similar).
- viralTechniques: concrete tactics used, each with a short why.
- fillInBlankScript: rewrite the talk track as a reusable script. Replace proper names, niches, products, cities, dollar amounts, percentages, and unique claims with [BRACKETED_LABELS] like [NICHE], [REVENUE_NUMBER], [TIMEFRAME], [PRODUCT]. Keep the original cadence. Do not invent facts that were not in the transcript.
- Return JSON only.`;

function clipTranscript(text: string): string {
  if (text.length <= MAX_TRANSCRIPT_CHARS) return text;
  const head = text.slice(0, 16_000);
  const tail = text.slice(-10_000);
  return `${head}\n\n[...middle of transcript omitted...]\n\n${tail}`;
}

function asStringList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const items = value.map((item) => String(item).trim()).filter(Boolean);
  return items.length ? items.slice(0, 12) : fallback;
}

function parseModelSchema(raw: unknown, fallback: TemplateSchema): TemplateSchema {
  const parsed = templateSchema.parse(raw);
  return {
    summary: parsed.summary.trim() || fallback.summary,
    visualHook: parsed.visualHook.trim() || fallback.visualHook,
    verbalHook: parsed.verbalHook.trim() || fallback.verbalHook,
    writtenHook: parsed.writtenHook.trim() || fallback.writtenHook,
    contentStructure: asStringList(parsed.contentStructure, fallback.contentStructure),
    viralTechniques: asStringList(parsed.viralTechniques, fallback.viralTechniques),
    fillInBlankScript: parsed.fillInBlankScript.trim() || fallback.fillInBlankScript,
  };
}

export async function templatizeTranscript(input: {
  title: string;
  text: string;
}): Promise<{
  schema: TemplateSchema;
  blanks: Record<string, string>;
  engine: TemplateEngine;
  engineNote?: string;
}> {
  const fallback = buildTemplateFromTranscript(input);
  if (!geminiApiKey()) {
    return { ...fallback, engine: "heuristic" };
  }

  try {
    const raw = await geminiGenerateJson({
      system: SYSTEM_PROMPT,
      user: `Title: ${input.title}\n\nTranscript:\n${clipTranscript(input.text)}`,
      schema: TEMPLATE_RESPONSE_SCHEMA,
    });
    const schema = parseModelSchema(raw, fallback.schema);
    const blanks = blanksFromFillInScript(schema.fillInBlankScript);
    return {
      schema,
      blanks: Object.keys(blanks).length ? blanks : fallback.blanks,
      engine: "gemini",
    };
  } catch (error) {
    const engineNote = error instanceof AiError && error.code === "QUOTA" ? error.message : undefined;
    console.error("[findscribe:ai] templatize fell back to heuristics", error);
    return { ...fallback, engine: "heuristic", engineNote };
  }
}
