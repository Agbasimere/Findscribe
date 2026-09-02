import { errorResponse, requireSessionUser } from "@/lib/billing/paid-action";
import { getExport } from "@/lib/library/queries";
import { ProviderError } from "@/lib/providers/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireSessionUser();
    const { id } = await context.params;
    const record = await getExport(id, user.uid);
    if (!record) throw new ProviderError("Export not found.", "NOT_FOUND", 404);
    return new Response(record.body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${record.filename}"`,
      },
    });
  } catch (error) {
    return errorResponse(error, user);
  }
}
