import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

/**
 * Password hashing utilities using scrypt.
 *
 * The stored format is `scrypt:<salt>:<hash>`, identical to the legacy
 * standalone auth service, so existing user records keep working after
 * the merge without any rehashing.
 */

/**
 * Hashes a plain-text password using scrypt.
 * @param password - The plain-text password.
 * @returns The hashed password string (format: `scrypt:salt:hash`).
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

/**
 * Verifies a plain-text password against a stored hash.
 * @param password - The plain-text password to check.
 * @param stored - The stored hashed password.
 * @returns `true` if the password matches, `false` otherwise.
 */
export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [, salt, hash] = stored.split(":");
    const check = scryptSync(password, salt, 64);
    return timingSafeEqual(check, Buffer.from(hash, "hex"));
  } catch {
    return false;
  }
}
