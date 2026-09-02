import { NextResponse } from "next/server";
import { readSessionFromCookies } from "@/lib/auth/cookies";
import { presentUser } from "@/lib/auth/public-user";

export async function GET() {
  const user = await readSessionFromCookies();
  if (!user || user.isAnonymous) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: await presentUser(user) });
}
