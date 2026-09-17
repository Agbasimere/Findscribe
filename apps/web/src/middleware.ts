import { NextResponse, type NextRequest } from "next/server";
import { decryptSession, SESSION_COOKIE } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/paths";

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(safeNextPath(request.nextUrl.pathname + request.nextUrl.search))}`;
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const dest = safeNextPath(request.nextUrl.pathname + request.nextUrl.search);
  if (dest !== request.nextUrl.pathname + request.nextUrl.search) {
    return NextResponse.redirect(new URL(dest, request.url));
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return redirectToLogin(request);

  const session = await decryptSession(token);
  if (session && !session.isAnonymous) return NextResponse.next();
  if (session?.isAnonymous) {
    const response = redirectToLogin(request);
    response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
  }

  // Cookie is present but this runtime could not verify it (common on
  // Cloudflare when Edge middleware is missing the Worker secret).
  // Let the Node dashboard layout decide with the runtime secret.
  return NextResponse.next();
}

export const config = {
  matcher: ["/app", "/app/:path*"],
};
