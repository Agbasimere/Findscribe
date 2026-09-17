import {
  classifyChatIntent,
  dateRangeLabel,
  intakeSystemNote,
  isContentMission,
  redirectToLockedJob,
  redirectToServices,
  type ChatInput,
  type DateRangePreset,
  type SessionUser,
  type VideoDurationFilter,
} from "@findscribe/shared";
import { geminiApiKey } from "@/lib/ai/config";
import { AiError } from "@/lib/ai/errors";
import { geminiGenerateText } from "@/lib/ai/gemini";
import { runChargedAction } from "@/lib/billing/paid-action";
import { saveContentSearch } from "@/lib/library/queries";
import { lastYoutubeSource } from "@/lib/providers/youtube/adapter";
import { requireCapability } from "@/lib/providers/registry";
import { routeChatIntent, type IntentRoute } from "@/lib/chat/intent";

const CHAT_SYSTEM = `You are Lisa, a conversational assistant for YouTube content strategy.
You help with finding viral videos, transcribing captions, building templates, hooks, and scripts.
Do not dump a menu of options unless the user is off-topic or asks what you can do.
If they already named a niche or pasted a YouTube URL, act on it. Do not ask them to pick from a dropdown.
If they ask about anything else (maths, homework, coding, design, weather, general knowledge), refuse in one short sentence and mention you can find viral videos, transcribe captions, or build a template.
YouTube search and captions are live. Instagram, TikTok, and Facebook are not yet.
Never invent video titles, view counts, or niche lists as if you searched YouTube. Live search is handled by the app.
Keep replies concise and conversational.`;

function clip(text: string, max = 1_500) {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max).trim()}…`;
}

export async function searchYoutubeForChat(
  user: SessionUser,
  input: {
    keywords: string;
    dateRange: DateRangePreset;
    minLikes?: number;
    maxLikes?: number;
    minViews?: number;
    maxResults?: number;
    duration?: VideoDurationFilter;
  },
) {
  const adapter = requireCapability("youtube", "searchContent");
  const keywords = input.keywords.trim() || "viral";
  const idempotencyKey = crypto.randomUUID();
  const maxResults = Math.min(Math.max(input.maxResults ?? 9, 1), 25);
  return runChargedAction({
    user,
    actionType: "search",
    idempotencyKey,
    work: async () => {
      const results = await adapter.searchContent({
        keywords,
        dateRange: input.dateRange,
        maxResults,
        minLikes: input.minLikes,
        maxLikes: input.maxLikes,
        minViews: input.minViews,
        duration: input.duration,
      });
      const title = `${keywords} · ${dateRangeLabel(input.dateRange)}`;
      await saveContentSearch({
        id: idempotencyKey,
        userId: user.uid,
        platform: "youtube",
        title,
        query: {
          platform: "youtube",
          keywords,
          dateRange: input.dateRange,
          minLikes: input.minLikes,
          maxLikes: input.maxLikes,
        },
        results,
      });
      return {
        results,
        title,
        source: lastYoutubeSource(),
        reply:
          results.length > 0
            ? `Here are ${results.length} live YouTube results for “${keywords}”, using your brief. Watch, transcribe, or templatize here.`
            : `No YouTube videos matched that brief for “${keywords}”. Loosen likes, date, or niche and try again.`,
      };
    },
  });
}

export async function replyInChat(
  input: ChatInput,
): Promise<IntentRoute & { engine: "gemini" | "router" | "quota" }> {
  const routed = routeChatIntent(input.message);
  const plan = classifyChatIntent(input.message);

  if (!isContentMission(input.message, { hasResults: Boolean(input.history?.length) })) {
    return {
      reply: input.brief
        ? redirectToLockedJob(input.message, { ...input.brief, step: "ready" })
        : redirectToServices(input.message),
      engine: "router",
    };
  }

  if (plan.kind !== "chat" || !geminiApiKey()) {
    return { ...routed, engine: "router" };
  }

  try {
    const turns = [
      ...(input.history ?? []).map((item) => ({
        role: item.role,
        content: clip(item.content),
      })),
      { role: "user" as const, content: clip(input.message, 4_000) },
    ];
    const reply = await geminiGenerateText({
      system: [CHAT_SYSTEM, intakeSystemNote(input.brief)].filter(Boolean).join("\n\n"),
      turns,
    });
    return {
      reply,
      action: routed.action,
      engine: "gemini",
    };
  } catch (error) {
    if (error instanceof AiError && error.code === "QUOTA") {
      return {
        reply: error.message,
        action: routed.action,
        engine: "quota",
      };
    }
    console.error("[findscribe:ai] chat fell back to routing", error);
    return { ...routed, engine: "router" };
  }
}
