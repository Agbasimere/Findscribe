import { chatInputSchema, classifyChatIntent, isContentMission, isPlatformLive, keywordsFromIntake } from "@findscribe/shared";
import { replyInChat, searchYoutubeForChat } from "@/lib/ai/chat";
import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = chatInputSchema.parse(await request.json());
    if (input.brief?.platform && !isPlatformLive(input.brief.platform)) {
      return jsonWithSession(user, {
        reply: `${input.brief.platform} isn’t live in FindScribe yet. Pick YouTube for this chat, or start a new one when that platform ships.`,
        engine: "router",
      });
    }

    const plan = classifyChatIntent(input.message);
    const brief = input.brief;
    const keywords = (brief ? keywordsFromIntake(brief) : "") || plan.keywords;
    const wantsSearch =
      input.runSearch === true ||
      (input.runSearch !== false &&
        !brief &&
        (plan.kind === "search" || plan.kind === "creators") &&
        isContentMission(input.message));

    if (wantsSearch) {
      const { data, session } = await searchYoutubeForChat(user, {
        keywords,
        dateRange: brief?.dateRange ?? plan.dateRange,
        minLikes: brief?.minLikes,
        maxLikes: brief?.maxLikes,
        minViews: brief?.minViews,
        maxResults: brief?.maxResults,
        duration: brief?.duration,
      });
      return jsonWithSession(session, { ...data, engine: "youtube" });
    }

    const result = await replyInChat(input);
    return jsonWithSession(user, result);
  } catch (error) {
    return errorResponse(error, user);
  }
}
