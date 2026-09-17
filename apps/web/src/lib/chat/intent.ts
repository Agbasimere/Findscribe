import { classifyChatIntent } from "@findscribe/shared";

export type IntentRoute = {
  reply: string;
  action?: { label: string; href: string };
};

export function routeChatIntent(raw: string): IntentRoute {
  const plan = classifyChatIntent(raw);

  if (plan.kind === "transcribe") {
    return {
      reply:
        "Paste a YouTube URL, or tell me which result to transcribe (for example: “transcribe the first one”). Captions open in the side panel.",
    };
  }

  if (plan.kind === "templatize") {
    return {
      reply:
        "I can turn captions into a fill-in-the-blank template here. Search first, then say “templatize the first one”, or tap Template on a card.",
    };
  }

  if (plan.kind === "creators") {
    return {
      reply: plan.keywords
        ? `Searching live YouTube videos for “${plan.keywords}”.`
        : "Searching live YouTube videos.",
    };
  }

  if (plan.kind === "search") {
    return {
      reply: plan.keywords
        ? `Searching live YouTube videos for “${plan.keywords}”.`
        : "Searching live YouTube videos.",
    };
  }

  return {
    reply:
      "I can find viral YouTube videos, transcribe one, or turn it into a template — all in this chat. Try “find viral personal finance videos”.",
  };
}

export function titleFromPrompt(text: string) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 42) return cleaned || "New chat";
  return `${cleaned.slice(0, 42).trim()}…`;
}

export function pickResultIndex(raw: string, count: number) {
  const text = raw.toLowerCase();
  if (/\b(second|2nd|#2)\b/.test(text)) return Math.min(1, count - 1);
  if (/\b(third|3rd|#3)\b/.test(text)) return Math.min(2, count - 1);
  if (/\blast\b/.test(text)) return count - 1;
  return 0;
}
