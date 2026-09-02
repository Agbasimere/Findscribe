import { NextResponse } from "next/server";
import { credentialsSchema } from "@findscribe/shared";
import { AuthError, registerAccount } from "@/lib/auth/auth-service";
import { applySession, readSessionFromCookies } from "@/lib/auth/cookies";
import { presentUser } from "@/lib/auth/public-user";

export async function POST(request: Request) {
  try {
    const body = credentialsSchema.parse(await request.json());
    const current = await readSessionFromCookies();
    const user = await registerAccount({ ...body, current });
    const response = NextResponse.json({ user: await presentUser(user) });
    await applySession(response, user);
    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Enter a valid email, password, and name." }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Unable to create account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
