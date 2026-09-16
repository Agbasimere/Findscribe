import { redirect } from "next/navigation";
import { readSessionFromCookies } from "@/lib/auth/cookies";
import { safeNextPath } from "@/lib/auth/paths";

export async function redirectIfSignedIn(next?: string | null) {
  const session = await readSessionFromCookies();
  if (session && !session.isAnonymous) {
    redirect(safeNextPath(next ?? null));
  }
}
