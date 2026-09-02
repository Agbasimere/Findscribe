import { NextResponse } from "next/server";
import { clearSession, readSessionFromCookies } from "@/lib/auth/cookies";
import { safeNextPath } from "@/lib/auth/paths";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNextPath(url.searchParams.get("next"));
  const existing = await readSessionFromCookies();
  if (existing && !existing.isAnonymous) {
    return NextResponse.redirect(new URL(next, url.origin));
  }

  const signup = new URL("/signup", url.origin);
  signup.searchParams.set("next", next);
  const response = NextResponse.redirect(signup);
  if (existing?.isAnonymous) clearSession(response);
  return response;
}

export async function POST() {
  return NextResponse.json(
    { error: "Create an account to use FindScribe.", code: "SIGNUP_REQUIRED" },
    { status: 401 },
  );
}
