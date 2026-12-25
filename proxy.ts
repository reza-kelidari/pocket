import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Request gate for the merged application.
 *
 * Pages that must stay reachable without a session — the splash screen and
 * the built-in auth pages (`/login`, `/signup`) — are passed through. Any
 * other page without an `auth` cookie is bounced to `/splash`, which then
 * decides between the login page and the app itself.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = request.cookies.get("auth");
  const pathname = request.nextUrl.pathname;
  const isPublic =
    pathname.startsWith("/splash") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/privacy") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".png")

  if (isPublic) {
    return NextResponse.next();
  }

  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/splash", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};
