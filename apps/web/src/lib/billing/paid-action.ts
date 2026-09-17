import { NextResponse } from "next/server";
import { type PaidActionType, type SessionUser } from "@findscribe/shared";
import { applySession, readSessionFromCookies } from "@/lib/auth/cookies";
import { presentUser } from "@/lib/auth/public-user";
import { CreditError, refundPaidAction, reservePaidAction, settlePaidAction } from "@/lib/credits/ledger";
import { AiError } from "@/lib/ai/errors";
import { ProviderError } from "@/lib/providers/types";

export class PaidActionError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: "GUEST_LIMIT" | "CREDIT_LIMIT" | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "PaidActionError";
  }
}

export async function requireSessionUser(): Promise<SessionUser> {
  const user = await readSessionFromCookies();
  if (!user || user.isAnonymous) {
    throw new PaidActionError("Create an account to use FindScribe.", 401, "UNAUTHORIZED");
  }
  return user;
}

export async function runChargedAction<T>(input: {
  user: SessionUser;
  actionType: PaidActionType;
  idempotencyKey: string;
  resourceId?: string;
  work: () => Promise<T>;
}): Promise<{ data: T; session: SessionUser }> {
  const { user, actionType, idempotencyKey, resourceId, work } = input;

  if (user.isAnonymous) {
    throw new PaidActionError("Create an account to use FindScribe.", 401, "UNAUTHORIZED");
  }

  await reservePaidAction({ uid: user.uid, actionType, idempotencyKey });
  try {
    const data = await work();
    await settlePaidAction({
      uid: user.uid,
      actionType,
      idempotencyKey,
      resourceId,
    });
    return { data, session: user };
  } catch (error) {
    await refundPaidAction(idempotencyKey).catch(() => undefined);
    throw error;
  }
}

export async function jsonWithSession(
  session: SessionUser,
  body: Record<string, unknown>,
  status = 200,
) {
  const response = NextResponse.json(
    { ...body, user: await presentUser(session) },
    { status },
  );
  if (session.isAnonymous) await applySession(response, session);
  return response;
}

export async function errorResponse(error: unknown, session?: SessionUser) {
  const user = session ? await presentUser(session) : undefined;
  if (error instanceof PaidActionError) {
    return NextResponse.json({ error: error.message, code: error.code, user }, { status: error.status });
  }
  if (error instanceof CreditError) {
    return NextResponse.json({ error: error.message, code: error.code, user }, { status: error.status });
  }
  if (error instanceof ProviderError) {
    return NextResponse.json({ error: error.message, code: error.code, user }, { status: error.status });
  }
  if (error instanceof AiError) {
    const status = error.code === "QUOTA" ? 429 : error.code === "NEEDS_CREDENTIALS" ? 503 : 502;
    return NextResponse.json({ error: error.message, code: error.code, user }, { status });
  }
  if (error && typeof error === "object" && "issues" in error && (error as { name?: string }).name === "ZodError") {
    return NextResponse.json({ error: "Invalid request.", code: "INVALID", user }, { status: 400 });
  }
  console.error(error);
  return NextResponse.json({ error: "Something went wrong.", code: "UNKNOWN", user }, { status: 500 });
}
