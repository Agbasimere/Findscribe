import { NextResponse } from "next/server";
import { credentialsSchema } from "@findscribe/shared";
import { AuthError, loginAccount } from "@/lib/auth/auth-service";
import { applySession } from "@/lib/auth/cookies";
import { presentUser } from "@/lib/auth/public-user";

export async function POST(request: Request) {
  try {
    const body = credentialsSchema.pick({ email: true, password: true }).parse(await request.json());
    const user = await loginAccount(body);
    const response = NextResponse.json({ user: await presentUser(user) });
    await applySession(response, user);
    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
