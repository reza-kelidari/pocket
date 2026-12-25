import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import pool from "@/utility/db/postgres";

/**
 * Database-backed session maangement.
 *
 * Sessions live in the same PostgreSQL database as the rest of the
 * application (table `"session"`), in the exact layout used by the legacy
 * standalone auth service (`sid` + `sess` JSON + `expire`). The session id
 * is signed into the cookie the same way `express-session` does
 * (`s:<sid>.<hmac>`), so cookies issued before the merge remain valid.
 */

/** Name of the browser cookie holding the signed session id. */
export const SESSION_COOKIE_NAME = "auth";

/** Session lifetime: 30 days. */
export const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

/** Cookie options applied when the session cookie is set or cleared.
 *
 * The `Secure` attribute is derived from the request protocol: it is set
 * when the client reached the app over HTTPS (directly or through a proxy
 * that forwards `x-forwarded-proto`). This keeps the cookie working on
 * plain-HTTP LAN deployments while staying secure in production. Set
 * `COOKIE_SECURE=true|false` in the environment to force either mode.
 *
 * @param requestHeaders - Headers of the current request, when available.
 */
export function sessionCookieOptions(requestHeaders?: Headers) {
  let secure: boolean;
  const override = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (override === "true") {
    secure = true;
  } else if (override === "false") {
    secure = false;
  } else {
    const proto = requestHeaders?.get("x-forwarded-proto");
    secure = Boolean(proto && proto.split(",")[0].trim() === "https");
  }

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

/** Reads (and validates) the session secret from the environment. */
function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET must be set in .env file");
  }
  return secret;
}

/**
 * Signs a session id, mirroring the `cookie-signature` format used by
 * `express-session` (`s:<sid>.<hmac-sha256>`).
 * @param sid - The raw session id.
 * @returns The signed cookie value.
 */
export function signSessionId(sid: string): string {
  const signature = createHmac("sha256", getSessionSecret())
    .update(sid)
    .digest("base64")
    .replace(/=+$/, "");
  return `s:${sid}.${signature}`;
}

/**
 * Verifies and extracts a session id from a cookie value.
 * @param value - The raw cookie value (e.g. `s:<sid>.<sig>`).
 * @returns The session id, or `null` if the value is not properly signed.
 */
export function unsignSessionId(value: string): string | null {
  if (!value.startsWith("s:")) return null;
  const raw = value.slice(2);
  const separator = raw.lastIndexOf(".");
  if (separator === -1) return null;

  const sid = raw.slice(0, separator);
  const signature = raw.slice(separator + 1);
  const expected = createHmac("sha256", getSessionSecret())
    .update(sid)
    .digest("base64")
    .replace(/=+$/, "");

  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return null;
  }
  return sid;
}

/** Shape of the JSON payload persisted in the `sess` column. */
interface SessionData {
  cookie?: { originalMaxAge?: number; expires?: string };
  user?: { id?: number };
}

/**
 * Creates a new session row for the given user.
 *
 * Expired sessions are pruned opportunistically (about one in ten calls),
 * which keeps the table tidy without a background timer.
 *
 * @param userId - The authenticated user's id.
 * @returns The raw (unsigned) session id.
 */
export async function createSession(userId: number): Promise<string> {
  const sid = randomBytes(24).toString("base64url");
  const expires = new Date(Date.now() + SESSION_MAX_AGE_MS);
  const sess: SessionData = {
    cookie: {
      originalMaxAge: SESSION_MAX_AGE_MS,
      expires: expires.toISOString(),
    },
    user: { id: userId },
  };

  await pool.query(
    `INSERT INTO "session" (sid, sess, expire) VALUES ($1, $2, $3)`,
    [sid, JSON.stringify(sess), expires],
  );

  if (Math.random() < 0.1) {
    await pool
      .query(`DELETE FROM "session" WHERE expire < now()`)
      .catch(() => {});
  }

  return sid;
}

/**
 * Deletes a session row, effectively logging the user out.
 * @param sid - The raw session id.
 */
export async function destroySession(sid: string): Promise<void> {
  await pool.query(`DELETE FROM "session" WHERE sid = $1`, [sid]);
}

/**
 * Resolves the user id stored in a session row.
 * @param sid - The raw session id.
 * @returns The user id, or `null` if the session is missing or expired.
 */
export async function getSessionUserId(sid: string): Promise<number | null> {
  try {
    const res = await pool.query(
      `SELECT sess FROM "session" WHERE sid = $1 AND expire > now()`,
      [sid],
    );

    const row = res.rows[0] as { sess?: string | SessionData } | undefined;
    if (!row) return null;

    const sess: SessionData =
      typeof row.sess === "string" ? (JSON.parse(row.sess) as SessionData) : (row.sess as SessionData);

    const id = sess?.user?.id;
    return typeof id === "number" ? id : null;
  } catch (error) {
    console.error("Session lookup failed:", error);
    return null;
  }
}
