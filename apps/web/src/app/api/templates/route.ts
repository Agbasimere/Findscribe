import { templatizeInputSchema, type LibraryTemplate } from "@findscribe/shared";
import { templatizeTranscript } from "@/lib/ai/templatize";
import { errorResponse, jsonWithSession, requireSessionUser, runChargedAction } from "@/lib/billing/paid-action";
import { getTranscript, listTemplates, saveTemplate } from "@/lib/library/queries";
import { ProviderError } from "@/lib/providers/types";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    const templates = await listTemplates(user.uid);
    return jsonWithSession(user, { templates });
  } catch (error) {
    return errorResponse(error, user);
  }
}

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = templatizeInputSchema.parse(await request.json());
    const userId = user.uid;
    const { data, session } = await runChargedAction({
      user,
      actionType: "templatize",
      idempotencyKey: input.idempotencyKey,
      work: async () => {
        let title = input.title?.trim() || input.name?.trim() || "Untitled template";
        let text = input.pastedText?.trim() ?? "";
        let transcriptId: string | null = input.transcriptId ?? null;

        if (input.transcriptId) {
          const transcript = await getTranscript(input.transcriptId, userId);
          if (!transcript) {
            throw new ProviderError("Transcript not found.", "NOT_FOUND", 404);
          }
          text = transcript.text;
          title = input.name?.trim() || `${transcript.title} template`;
          transcriptId = transcript.id;
        }

        if (!text) {
          throw new ProviderError(
            "Choose a saved transcript or paste text to templatize.",
            "INVALID",
            400,
          );
        }

        const { schema, blanks, engine, engineNote } = await templatizeTranscript({ title, text });
        const record: LibraryTemplate = {
          id: crypto.randomUUID(),
          userId,
          transcriptId,
          name: title,
          schema,
          blanks,
          engine,
          engineNote,
          createdAt: new Date().toISOString(),
        };
        return saveTemplate(record);
      },
    });
    return jsonWithSession(session, { template: data });
  } catch (error) {
    return errorResponse(error, user);
  }
}
