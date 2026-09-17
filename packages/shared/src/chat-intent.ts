import type { DateRangePreset } from "./types";

export type ChatTurnKind = "search" | "creators" | "transcribe" | "templatize" | "chat";

export type ChatTurnPlan = {
  kind: ChatTurnKind;
  keywords: string;
  dateRange: DateRangePreset;
};

const FILLER =
  /\b(okay|ok|pls|please|could|can|you|ya|just|like|help|me|us|some|any|the|a|an|of|for|to|on|about|in|with|from|my|i|i'd|i’d|want|wanna|need|looking|look|up|find|search|show|get|give|bring|out|youtube|yt|videos?|video|viral|trending|winning|posts?|content|clips?|shorts?|niches?|niche|results?|high-performing|high performing|already|working)\b/gi;

const DATE_FILLER =
  /\b(past|last|this)\s+(week|month|quarter|year)\b|\blast\s+3\s+months\b|\bthree\s+months\b/gi;

export function dateRangeFromPrompt(raw: string): DateRangePreset {
  const text = raw.toLowerCase();
  if (/\b(past|last|this)\s+week\b/.test(text)) return "past_week";
  if (/\bpast quarter\b|\blast 3 months\b|\bthree months\b/.test(text)) return "past_quarter";
  if (/\b(past|last|this)\s+year\b/.test(text)) return "past_year";
  if (/\b(past|last|this)\s+month\b/.test(text)) return "past_month";
  return "past_month";
}

export function keywordsFromPrompt(raw: string): string {
  const cleaned = raw
    .replace(DATE_FILLER, " ")
    .replace(FILLER, " ")
    .replace(/[?!,.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || raw.replace(/\s+/g, " ").trim();
}

export function classifyChatIntent(raw: string): ChatTurnPlan {
  const text = raw.trim().toLowerCase();
  const keywords = keywordsFromPrompt(raw);
  const dateRange = dateRangeFromPrompt(raw);

  if (!text) return { kind: "chat", keywords: "", dateRange };

  const wantsCreators = /\bcreators?\b/.test(text) || /\bchannels?\b/.test(text);
  const wantsSearch =
    /\b(find|search|viral|trending|winning|niches?)\b/.test(text) ||
    /\b(youtube|tiktok|instagram|facebook|ig)\b/.test(text);
  const wantsTranscribe =
    /\b(transcri|caption|srt|vtt)\b/.test(text) ||
    /youtube\.com|youtu\.be|tiktok\.com|instagram\.com/.test(text);
  const wantsTemplate = /\b(templat|script|fill[- ]in)\b/.test(text);

  if (wantsTranscribe && !/\b(find|search|viral|trending)\b/.test(text)) {
    return { kind: "transcribe", keywords, dateRange };
  }
  if (wantsTemplate && !/\b(find|search|viral)\b/.test(text)) {
    return { kind: "templatize", keywords, dateRange };
  }
  if (wantsCreators && !/\b(videos?|posts?|clips?|shorts?)\b/.test(text)) {
    return { kind: "creators", keywords, dateRange };
  }
  if (wantsSearch || wantsTranscribe) {
    return { kind: "search", keywords, dateRange };
  }
  return { kind: "chat", keywords, dateRange };
}
