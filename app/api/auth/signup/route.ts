/**
 * @fileoverview Signup API Route
 *
 * Creates a new user account (when `SIGNUP` is enabled) and immediately
 * opens a session for it. Validation rules and messages are carried over
 * from the legacy standalone auth service.
 *
 * @module app/api/auth/signup
 */

import { NextRequest, NextResponse } from "next/server";
import pool from "@/utility/db/postgres";
import { hashPassword } from "@/utility/auth/password";
import {
  SESSION_COOKIE_NAME,
  createSession,
  sessionCookieOptions,
  signSessionId,
} from "@/utility/auth/session";
import { allowRequest } from "@/utility/auth/rateLimit";

/** Whether new-account registration is currently open. */
export const SIGNUP_ENABLED = ["true", "1", "yes"].includes(
  String(process.env.SIGNUP ?? "")
    .trim()
    .toLowerCase(),
);

/**
 * Normalizes a redirect target to a safe internal path.
 * @param target - The requested redirect target.
 * @returns A safe path to redirect to.
 */
function safeRedirect(target: unknown): string {
  if (typeof target === "string" && target.startsWith("/") && !target.startsWith("//")) {
    return target;
  }
  return "/";
}

export async function POST(req: NextRequest) {
  if (!allowRequest(`signup:${req.headers.get("x-forwarded-for") ?? "unknown"}`)) {
    return NextResponse.json(
      { message: "تلاش‌های زیادی انجام شد. کمی بعد دوباره امتحان کن." },
      { status: 429 },
    );
  }

  if (!SIGNUP_ENABLED) {
    return NextResponse.json(
      { message: "ثبت‌نام در حال حاضر فعال نیست." },
      { status: 403 },
    );
  }

  try {
    const { name = "", username = "", password = "", confirm = "", redirect } =
      (await req.json().catch(() => ({}))) || {};
    const displayName = String(name).trim();
    const uname = String(username).trim().toLowerCase();

    if (!displayName || displayName.length > 15) {
      return NextResponse.json(
        { message: "نام نمایشی رو وارد کن (حداکثر ۱۵ کاراکتر)." },
        { status: 400 },
      );
    }
    if (!/^[a-z0-9_]{6,15}$/.test(uname)) {
      return NextResponse.json(
        {
          message:
            "نام کاربری باید ۶ تا ۱۵ کاراکتر و فقط حروف کوچک انگلیسی، عدد یا _ باشه.",
        },
        { status: 400 },
      );
    }
    if (String(password).length < 8) {
      return NextResponse.json(
        { message: "رمز عبور باید حداقل ۸ کاراکتر باشه." },
        { status: 400 },
      );
    }
    if (password !== confirm) {
      return NextResponse.json(
        { message: "تکرار رمز عبور یکسان نیست." },
        { status: 400 },
      );
    }

    const dup = await pool.query("SELECT 1 FROM users WHERE username = $1", [
      uname,
    ]);
    if (dup.rowCount) {
      return NextResponse.json(
        { message: "این نام کاربری قبلاً گرفته شده." },
        { status: 409 },
      );
    }

    const { rows } = await pool.query(
      "INSERT INTO users (username, name, password) VALUES ($1, $2, $3) RETURNING id",
      [uname, displayName, hashPassword(String(password))],
    );
    const userId = rows[0].id as number;

    const sid = await createSession(userId);

    const res = NextResponse.json({
      ok: true,
      redirect: safeRedirect(redirect),
    });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      signSessionId(sid),
      sessionCookieOptions(req.headers),
    );
    return res;
  } catch (error) {
    console.error("POST /api/auth/signup error:", error);
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json(
        { message: "این نام کاربری موجوده." },
        { status: 409 },
      );
    }
    return NextResponse.json({ message: "خطای داخلی سرور." }, { status: 500 });
  }
}
