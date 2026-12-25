/**
 * Minimal in-memory rate limiter for authentication attempts.
 *
 * Good enough for a single-process personal application: it slows down
 * brute-force attempts on the login endpoint. Counts are kept per key
 * (e.g. `login:<ip>`) inside a Map that prunes itself as entries expire.
 */

const buckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Returns whether a request identified by `key` is allowed through.
 *
 * @param key - Unique key per caller and action (e.g. `login:1.2.3.4`).
 * @param limit - Maximum attempts inside the window.
 * @param windowMs - Window length in milliseconds.
 * @returns `true` if the request is allowed, `false` when the limit is hit.
 */
export function allowRequest(
  key: string,
  limit = 8,
  windowMs = 15 * 60 * 1000,
): boolean {
  const now = Date.now();

  for (const [k, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

/**
 * Clears the counter for a key, e.g. after a successful login.
 * @param key - The key whose counter should be reset.
 */
export function resetRateLimit(key: string): void {
  buckets.delete(key);
}
