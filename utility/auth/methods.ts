import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  getSessionUserId,
  unsignSessionId,
} from "@/utility/auth/session";

/**
 * Resolves the id of the currently authenticated user.
 *
 * The signed `auth` cookie is verified and matched against a live session
 * row in the application's own database — no external auth service is
 * involved anymore.
 *
 * @returns The user id, or `null` when the visitor is not authenticated.
 */
export async function getCurrentUserId(): Promise<number | null> {
  const rawCookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!rawCookie) return null;

  const sid = unsignSessionId(rawCookie);
  if (!sid) return null;

  return getSessionUserId(sid);
}
