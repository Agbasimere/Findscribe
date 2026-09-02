import { saveTemplateInputSchema } from "@findscribe/shared";
import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { getTemplate, saveTemplate } from "@/lib/library/queries";
import { ProviderError } from "@/lib/providers/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireSessionUser();
    const { id } = await context.params;
    const template = await getTemplate(id, user.uid);
    if (!template) throw new ProviderError("Template not found.", "NOT_FOUND", 404);
    return jsonWithSession(user, { template });
  } catch (error) {
    return errorResponse(error, user);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireSessionUser();
    const { id } = await context.params;
    const existing = await getTemplate(id, user.uid);
    if (!existing) throw new ProviderError("Template not found.", "NOT_FOUND", 404);
    const input = saveTemplateInputSchema.parse(await request.json());
    const template = await saveTemplate({
      ...existing,
      name: input.name,
      schema: input.schema,
      blanks: input.blanks,
      transcriptId: input.transcriptId ?? existing.transcriptId,
    });
    return jsonWithSession(user, { template });
  } catch (error) {
    return errorResponse(error, user);
  }
}
