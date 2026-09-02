import { exportInputSchema } from "@findscribe/shared";
import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { getTemplate, getTranscript, listExports, saveExport } from "@/lib/library/queries";
import { ProviderError } from "@/lib/providers/types";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    const exports = (await listExports(user.uid)).map((item) => ({ ...item, body: "" }));
    return jsonWithSession(user, { exports });
  } catch (error) {
    return errorResponse(error, user);
  }
}

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = exportInputSchema.parse(await request.json());
    let title = "Export";
    let payload: unknown;

    if (input.kind === "transcript" || input.kind === "extract") {
      const transcript = await getTranscript(input.id, user.uid);
      if (!transcript) throw new ProviderError("Transcript not found.", "NOT_FOUND", 404);
      title = transcript.title;
      payload =
        input.kind === "extract"
          ? {
              title: transcript.title,
              source: transcript.ref,
              stats: transcript.content
                ? {
                    views: transcript.content.viewCount,
                    likes: transcript.content.likeCount,
                    comments: transcript.content.commentCount,
                    durationSeconds: transcript.content.durationSeconds,
                    publishedAt: transcript.content.publishedAt,
                  }
                : null,
              transcript: transcript.text,
              cues: transcript.cues,
            }
          : transcript;
    } else {
      const template = await getTemplate(input.id, user.uid);
      if (!template) throw new ProviderError("Template not found.", "NOT_FOUND", 404);
      title = template.name;
      payload = template;
    }

    const record = await saveExport({
      id: crypto.randomUUID(),
      userId: user.uid,
      kind: input.kind,
      title,
      filename: `${title.replace(/[^\w.-]+/g, "-").slice(0, 40) || "export"}.json`,
      body: JSON.stringify(payload, null, 2),
      createdAt: new Date().toISOString(),
    });
    return jsonWithSession(user, { export: record });
  } catch (error) {
    return errorResponse(error, user);
  }
}
