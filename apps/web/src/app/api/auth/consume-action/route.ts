import { NextResponse } from "next/server";
import { paidActionSchema } from "@findscribe/shared";
import { readSessionFromCookies } from "@/lib/auth/cookies";
import { presentUser } from "@/lib/auth/public-user";
import { CreditError, settlePaidAction } from "@/lib/credits/ledger";
export async function POST(request: Request) {
  const user = await readSessionFromCookies();
  if (!user || user.isAnonymous) {
    return NextResponse.json({ error: "Create an account to use FindScribe." }, { status: 401 });
  }

  let actionType: "search" | "transcribe" | "templatize";
  let idempotencyKey: string;
  try {
    const body = (await request.json()) as { actionType?: string; idempotencyKey?: string };
    actionType = paidActionSchema.parse(body.actionType);
    idempotencyKey =
      typeof body.idempotencyKey === "string" && body.idempotencyKey.length > 0
        ? body.idempotencyKey
        : crypto.randomUUID();
  } catch {
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  try {
    const settled = await settlePaidAction({
      uid: user.uid,
      actionType,
      idempotencyKey,
    });
    return NextResponse.json({
      user: await presentUser(user),
      charged: settled.charged,
      transactionId: settled.transaction.id,
    });
  } catch (error) {
    if (error instanceof CreditError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          user: await presentUser(user),
        },
        { status: error.status },
      );
    }
    throw error;
  }
}
