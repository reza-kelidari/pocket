/**
 * @fileoverview Login API Route
 *
 * Verifies the submitted credentials against the `users` table, opens a
 * database-backed session, and sets the signed `auth` cookie. Behavior and
 * validation messages are carried over from the legacy standalone auth
 * service.
 *
 * @module app/api/auth/login
 */

import { NextRequest, NextResponse } from "next/server";
import pool from "@/utility/db/postgres";
import { verifyPassword } from "@/utility/auth/password";
import {
  SESSION_COOKIE_NAME,
  createSession,
  sessionCookieOptions,
  signSessionId,
} from "@/utility/auth/session";
import { allowRequest, resetRateLimit } from "@/utility/auth/rateLimit";

/**
 * Maps a request to a stable rate-limit key.
 * @param req - The incoming request.
 * @returns The key identifying this caller.
 */
function callerKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  return `login:${ip}`;
}

/**
 * Normalizes a redirect target to a safe internal path.
 *
 * Only same-origin (or relative) destinations are honored; anything else
 * falls back to the home page.
 *
 * @param target - The requested redirect target.
 * @param origin - This application's origin.
 * @returns A safe path to redirect to.
 */
function safeRedirect(target: unknown, origin: string): string {
  if (typeof target !== "string" || !target) return "/";
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  try {
    const url = new URL(target);
    if (url.origin === new URL(origin).origin) return url.pathname + url.search;
  } catch {
    // not a URL — ignore
  }
  return "/";
}

export async function POST(req: NextRequest) {
  const key = callerKey(req);
  if (!allowRequest(key)) {
    return NextResponse.json(
      { message: "تلاش‌های زیادی انجام شد. کمی بعد دوباره امتحان کن." },
      { status: 429 },
    );
  }

  try {
    const { username = "", password = "", redirect } =
      (await req.json().catch(() => ({}))) || {};
    const uname = String(username).trim().toLowerCase();

    if (!uname || !password) {
      return NextResponse.json(
        { message: "نام کاربری و رمز عبور رو وارد کن." },
        { status: 400 },
      );
    }

    const { rows } = await pool.query(
      "SELECT id, password FROM users WHERE username = $1",
      [uname],
    );
    const user = rows[0] as { id: number; password: string } | undefined;

    if (!user || !verifyPassword(String(password), user.password)) {
      return NextResponse.json(
        { message: "نام کاربری یا رمز عبور اشتباهه." },
        { status: 401 },
      );
    }

    const sid = await createSession(user.id);
    resetRateLimit(key);

    const origin = req.headers.get("x-forwarded-host")
      ? `https://${req.headers.get("x-forwarded-host")}`
      : req.nextUrl.origin;

    const res = NextResponse.json({
      ok: true,
      redirect: safeRedirect(redirect, origin),
    });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      signSessionId(sid),
      sessionCookieOptions(req.headers),
    );
    return res;
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json({ message: "خطای داخلی سرور." }, { status: 500 });
  }
}
