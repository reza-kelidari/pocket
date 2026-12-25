/**
 * @fileoverview Logout API Route
 *
 * Destroys the current session row, clears the `auth` cookie, and redirects
 * the client home. This capability did not exist in the legacy auth
 * service; it belongs to the merged application.
 *
 * @module app/api/auth/logout
 */

import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  destroySession,
  sessionCookieOptions,
  unsignSessionId,
} from "@/utility/auth/session";

export async function POST(req: NextRequest) {
  const rawCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const sid = rawCookie ? unsignSessionId(rawCookie) : null;

  if (sid) {
    try {
      await destroySession(sid);
    } catch (error) {
      console.error("POST /api/auth/logout error:", error);
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    ...sessionCookieOptions(req.headers),
    maxAge: 0,
  });
  return res;
}
