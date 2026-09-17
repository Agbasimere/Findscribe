import type { DateRangePreset, Platform } from "./types";
import { dateRangeLabel } from "./date-range";
import { formatCompactNumber } from "./format";
import { classifyChatIntent } from "./chat-intent";

export const CHAT_SERVICES = [
  {
    id: "find",
    label: "Find viral videos",
    blurb: "Search live videos that match a niche and filters.",
  },
  {
    id: "transcribe",
    label: "Transcribe captions",
    blurb: "Pull spoken audio into text you can reuse.",
  },
  {
    id: "template",
    label: "Build a template",
    blurb: "Turn a video into a fill-in-the-blank script.",
  },
] as const;

export type ChatService = (typeof CHAT_SERVICES)[number]["id"];

export const CHAT_PLATFORMS = [
  { id: "youtube", label: "YouTube", live: true },
  { id: "instagram", label: "Instagram", live: false },
  { id: "tiktok", label: "TikTok", live: false },
  { id: "facebook", label: "Facebook", live: false },
] as const satisfies ReadonlyArray<{ id: Platform; label: string; live: boolean }>;

export type VideoDurationFilter = "any" | "short" | "medium" | "long";

export const VIDEO_DURATION_OPTIONS: Array<{ id: VideoDurationFilter; label: string }> = [
  { id: "any", label: "Any length" },
  { id: "short", label: "Under 4 min" },
  { id: "medium", label: "4–20 min" },
  { id: "long", label: "Over 20 min" },
];

export const VIDEO_COUNT_OPTIONS = [3, 6, 9, 12, 15] as const;

export type ChatIntakeStep = "open" | "service" | "platform" | "brief" | "ready";

export type ChatIntake = {
  step: ChatIntakeStep;
  service?: ChatService;
  platform?: Platform;
  niches?: string;
  titles?: string;
  minLikes?: number;
  maxLikes?: number;
  minViews?: number;
  maxResults?: number;
  dateRange?: DateRangePreset;
  duration?: VideoDurationFilter;
  url?: string;
};

export const SERVICE_PROMPT =
  "Let’s lock in what this chat is for so I don’t wander.\n\nWhich service do you want?";

export const PLATFORM_PROMPT =
  "YouTube is live now. Instagram, TikTok, and Facebook are next.\n\nWhich platform should I target?";

export const BRIEF_PROMPT =
  "Set the brief. Niche is required. Dashed fields are optional.\n\nI’ll stay on this track until you start a new chat.";

export function serviceLabel(id: ChatService) {
  return CHAT_SERVICES.find((item) => item.id === id)?.label ?? id;
}

export function platformLabel(id: Platform) {
  return CHAT_PLATFORMS.find((item) => item.id === id)?.label ?? id;
}

export function isPlatformLive(id: Platform) {
  return CHAT_PLATFORMS.find((item) => item.id === id)?.live === true;
}

export function parseServiceChoice(raw: string): ChatService | null {
  const text = raw.trim().toLowerCase();
  if (text === "find viral videos" || text === "find") return "find";
  if (text === "transcribe captions" || text === "transcribe") return "transcribe";
  if (text === "build a template" || text === "template") return "template";
  const content =
    /\b(youtube|yt|viral|niche|caption|videos?|shorts?|hook|creator|content|tiktok|instagram|facebook)\b/.test(
      text,
    );
  if (/\btemplat|fill[- ]in/.test(text)) return "template";
  if (/\btranscri|\bcaption|\bsrt\b|\bvtt\b/.test(text)) return "transcribe";
  if (content && /\b(find|search|viral|discover)\b/.test(text)) return "find";
  return null;
}

const CONTENT_WORK =
  /\b(youtube|yt|tiktok|instagram|facebook|viral|niche|caption|transcript|templat|hook|shorts?|creator|thumbnail|views?|likes?|script|content|videos?|channel|faceless)\b/i;

const OFF_TOPIC =
  /\b(maths?|mathematical|calculus|algebra|equation|derivative|integral|homework|weather|recipe|cook(?:ing)?|python|javascript|code this|programming|translate this essay|medical advice|legal advice|girlfriend|boyfriend|capital of|who won)\b/i;

function normalizeChatText(raw: string) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[?!.,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripGreetingPrefix(text: string) {
  return text.replace(/^(hi+|he+y+a*|he+l+o+|yo+|su+p+|hiya|howdy)(?:\s+there|\s+guys|\s+all)?(?:\s+|,)+/, "").trim();
}

const GREETING_ALONE =
  /^(hi+|he+y+a*|he+l+o+|yo+|su+p+|hiya|howdy|hola|morning|afternoon|evening|gm|gn)(?:\s+there|\s+guys|\s+all|\s+you)?$/;
const GREETING_PHRASE =
  /^(what'?s up|whats up|wassup|wsup|wyd|how are you|how re you|how r you|hows it going|how is it going|good (morning|afternoon|evening|night))$/;
const SMALL_TALK =
  /^(ok|okay|k|thanks|thank you|thx|cool|sure|yup|yeah|yes|no|nm|nothing|idk|lol|haha|nice|great|awesome|got it|alright|bet|hiya)$/;

export function looksLikeGreeting(raw: string) {
  const text = normalizeChatText(raw);
  if (!text) return false;
  if (GREETING_ALONE.test(text) || GREETING_PHRASE.test(text)) return true;
  const rest = stripGreetingPrefix(text);
  return Boolean(rest) && rest !== text && GREETING_PHRASE.test(rest);
}

export function isSmallTalk(raw: string) {
  return SMALL_TALK.test(normalizeChatText(raw));
}

export function isCapabilityAsk(raw: string) {
  const text = stripGreetingPrefix(normalizeChatText(raw)) || normalizeChatText(raw);
  if (!text) return false;
  return (
    /what (can|do|could|would|are) (you|u|this|findscribe)/.test(text) ||
    /how (can|do|could|would) (you|u|this|i) (help|work|use)/.test(text) ||
    /(tell|show|explain|teach) me (more about )?(what you|what this|yourself)/.test(text) ||
    /(?:want(?:ed)?|need(?:ed)?|would like|'d like|was wondering) to know what you/.test(text) ||
    /know what you (can )?do/.test(text) ||
    /what you (can )?do/.test(text) ||
    /what (are )?your (features|capabilities|services|options)/.test(text) ||
    /who are you|what is (this|findscribe|the app)/.test(text) ||
    /^(help me|can you help( me)?|what can i (do|use this for))$/.test(text)
  );
}

export function isGreetingOnly(raw: string) {
  return looksLikeGreeting(raw);
}

export function isCasualOpen(raw: string) {
  if (looksLikeGreeting(raw) || isSmallTalk(raw) || isCapabilityAsk(raw)) return true;
  const rest = stripGreetingPrefix(normalizeChatText(raw));
  return Boolean(rest) && (isSmallTalk(rest) || isCapabilityAsk(rest) || looksLikeGreeting(rest));
}

export function greetBack() {
  return "Hey — what’s up? What can I do for you?";
}

export function describeCapabilities() {
  return "I can find viral YouTube videos in a niche, pull captions from a URL, or turn a strong script into a fill-in-the-blank template. Tell me a topic, paste a link, or just say what you’re trying to make — I’ll take it from there.";
}

export function clarifyOpening() {
  return "I’m not sure I follow yet. I can find viral YouTube videos, transcribe captions, or build a template — tell me a topic or paste a URL and I’ll get going.";
}

export function shouldOfferServices(raw: string) {
  if (isCasualOpen(raw) || isCapabilityAsk(raw)) return false;
  return Boolean(divertedTopicLabel(raw)) || (OFF_TOPIC.test(raw) && !CONTENT_WORK.test(raw));
}

export function topicPrompt(service: ChatService) {
  if (service === "transcribe") {
    return "Paste a YouTube URL and I’ll pull the captions. Or tell me a niche and I’ll find videos first.";
  }
  if (service === "template") {
    return "Paste a YouTube URL to templatize, or tell me a niche and I’ll find videos we can turn into a template.";
  }
  return "YouTube is live. What niche, topic, or title should I search?";
}

export function hasRunnableSearch(raw: string) {
  if (!isContentMission(raw, { allowNiche: true })) return false;
  const plan = classifyChatIntent(raw);
  if (plan.kind !== "search" && plan.kind !== "creators") return false;
  const collapsed = raw.replace(/\s+/g, " ").trim().toLowerCase();
  if (plan.keywords.trim().toLowerCase() === collapsed) return false;
  const topic = plan.keywords.replace(/\b(find|search|viral|trending|videos?|youtube|yt)\b/gi, "").trim();
  return topic.length >= 3;
}

export function isLikelyNiche(raw: string) {
  const text = raw.trim();
  if (!text || text.length > 80 || /\?/.test(text) || OFF_TOPIC.test(text)) return false;
  if (looksLikeGreeting(text) || isSmallTalk(text) || isCapabilityAsk(text) || isCasualOpen(text)) {
    return false;
  }
  if (
    /^(can you|could you|would you|please|write|solve|explain|tackle|what |how |why |who |i (?:want(?:ed)?|need(?:ed)?|would like) to )/i.test(
      text,
    )
  ) {
    return false;
  }
  if (/\b(you|your|\bu\b)\b/i.test(text) && !CONTENT_WORK.test(text)) return false;
  if (/^(i|i'm|im|i'd|i’ve)\b/i.test(text) && !CONTENT_WORK.test(text)) return false;
  if (/\b(solve|explain|write me|tackle|homework|essay|design(?:ing)?)\b/i.test(text) && !CONTENT_WORK.test(text)) {
    return false;
  }
  const words = text.split(/\s+/);
  if (words.length === 1 && text.length < 3) return false;
  return words.length <= 8;
}

export function isContentMission(
  raw: string,
  options?: { allowNiche?: boolean; hasResults?: boolean },
) {
  const text = raw.trim();
  if (!text) return false;
  if (looksLikeGreeting(text) || isSmallTalk(text) || isCapabilityAsk(text)) return false;
  if (/youtube\.com|youtu\.be/i.test(text)) return true;
  if (parseServiceChoice(text) || parsePlatformChoice(text)) return true;
  if (OFF_TOPIC.test(text) && !CONTENT_WORK.test(text)) return false;
  if (CONTENT_WORK.test(text)) return true;
  if (options?.hasResults && /\b(first|second|third|this video|that video|hook|why)\b/i.test(text)) {
    return true;
  }
  if (options?.allowNiche && isLikelyNiche(text)) return true;
  return false;
}

export function divertedTopicLabel(raw: string) {
  const text = raw.toLowerCase();
  if (/\bmaths?\b|mathematical|calculus|algebra|equation|homework/.test(text)) return "maths problems";
  if (/\bweather\b|forecast/.test(text)) return "the weather";
  if (/\bcook|recipe|dinner/.test(text)) return "cooking";
  if (/\bpython|javascript|programming|\bcode\b/.test(text)) return "coding";
  if (/\bmedical|legal advice/.test(text)) return "that kind of advice";
  if (
    /\b(logo|figma|photoshop|illustrator|graphic design)\b/.test(text) ||
    (/\bdesign(?:ing)?\b/.test(text) && !CONTENT_WORK.test(text))
  ) {
    return "design work";
  }
  return null;
}

export function redirectToServices(raw: string) {
  if (isGreetingOnly(raw)) {
    return "Hey — I stay on content here. I can find viral videos, transcribe captions, or build a template.";
  }
  const topic = divertedTopicLabel(raw);
  if (topic) {
    return `I can’t do ${topic} right now. I can find viral videos, transcribe captions, or turn a winning script into a template. Which of those should we do?`;
  }
  return "I stay on content here — finding viral videos, transcribing captions, and building templates. Which of those should we do?";
}

export function redirectToPlatform(raw: string) {
  const topic = divertedTopicLabel(raw);
  const lead = topic
    ? `I don’t tackle ${topic}.`
    : "I only help with content strategy here.";
  return `${lead} YouTube is live now. Which platform should I target?`;
}

export function redirectToBrief(raw: string) {
  const topic = divertedTopicLabel(raw);
  const lead = topic
    ? `I don’t tackle ${topic}.`
    : "That isn’t part of this job.";
  return `${lead} Tell me the niche or paste a YouTube URL so I can stay on content.`;
}

export function redirectToLockedJob(raw: string, intake: ChatIntake) {
  const topic = divertedTopicLabel(raw);
  const job = `${serviceLabel(intake.service ?? "find")}${intake.platform ? ` on ${platformLabel(intake.platform)}` : ""}`;
  const lead = topic ? `I don’t tackle ${topic}.` : "I only answer content questions here.";
  return `${lead} This chat is locked to ${job}. I can search, transcribe, or templatize from that brief — start a new chat to switch.`;
}

export function parsePlatformChoice(raw: string): Platform | null {
  const text = raw.trim().toLowerCase();
  if (/\byoutube\b|\byt\b/.test(text)) return "youtube";
  if (/\binstagram\b|\big\b/.test(text)) return "instagram";
  if (/\btiktok\b|\btt\b/.test(text)) return "tiktok";
  if (/\bfacebook\b|\bfb\b/.test(text)) return "facebook";
  return null;
}

export function keywordsFromIntake(intake: Pick<ChatIntake, "niches" | "titles">) {
  return [intake.niches, intake.titles]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .join(" ")
    .trim();
}

export function formatIntakeBrief(intake: ChatIntake) {
  const lines = [
    `${serviceLabel(intake.service ?? "find")} · ${platformLabel(intake.platform ?? "youtube")}`,
  ];
  if (intake.niches?.trim()) lines.push(`Niche: ${intake.niches.trim()}`);
  if (intake.titles?.trim()) lines.push(`Titles: ${intake.titles.trim()}`);
  if (intake.minLikes || intake.maxLikes) {
    const min = intake.minLikes ? formatCompactNumber(intake.minLikes) : "any";
    const max = intake.maxLikes ? formatCompactNumber(intake.maxLikes) : "any";
    lines.push(`Likes: ${min}–${max}`);
  }
  if (intake.minViews) lines.push(`Min views: ${formatCompactNumber(intake.minViews)}`);
  if (intake.maxResults) lines.push(`Videos: ${intake.maxResults}`);
  if (intake.dateRange) lines.push(`Window: ${dateRangeLabel(intake.dateRange)}`);
  if (intake.duration && intake.duration !== "any") {
    const label = VIDEO_DURATION_OPTIONS.find((item) => item.id === intake.duration)?.label;
    if (label) lines.push(`Length: ${label}`);
  }
  if (intake.url?.trim()) lines.push(`URL: ${intake.url.trim()}`);
  return lines.join("\n");
}

export function intakeSystemNote(intake: {
  service?: ChatService;
  platform?: Platform;
  niches?: string;
  titles?: string;
  minLikes?: number;
  maxLikes?: number;
  minViews?: number;
  maxResults?: number;
  dateRange?: DateRangePreset;
  duration?: VideoDurationFilter;
  url?: string;
  step?: ChatIntakeStep;
} | null | undefined) {
  if (!intake?.service || !intake.platform || intake.step === "open" || intake.step === "service" || intake.step === "platform") {
    return "";
  }
  return `This chat is locked to ${serviceLabel(intake.service)} on ${platformLabel(intake.platform)}. Brief:\n${formatIntakeBrief({ ...intake, step: "ready", service: intake.service, platform: intake.platform })}\nStay on this job unless the user clearly starts a new task. Never invent live search results.`;
}
