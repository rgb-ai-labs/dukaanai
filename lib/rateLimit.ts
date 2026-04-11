/**
 * lib/rateLimit.ts
 *
 * Lightweight in-memory sliding-window rate limiter.
 *
 * LIMITATIONS (by design at this stage):
 *  - State lives in the Node.js process heap. On Vercel each serverless
 *    function invocation may run in a separate Lambda instance, so limits
 *    are enforced per-instance, not globally across all instances.
 *  - Memory is not persistent across cold starts.
 *  - Sufficient for blocking bursty single-source abuse at low traffic.
 *    Replace with Upstash Redis when distributed enforcement is needed.
 *
 * REPLACEMENT PATH:
 *  When traffic grows, swap `checkRateLimit` internals for an Upstash
 *  Redis INCR + EXPIRE pattern. The call-site interface stays the same.
 */

interface WindowEntry {
  timestamps: number[]
}

// Module-level store — shared across requests within the same Lambda instance
const store = new Map<string, WindowEntry>()

// Prune entries older than the window to keep memory bounded
function pruneWindow(entry: WindowEntry, windowMs: number, now: number): void {
  const cutoff = now - windowMs
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff)
}

/**
 * Check whether a given key has exceeded the rate limit.
 *
 * @param key      Identifier — typically IP address
 * @param limit    Max allowed requests in `windowMs`
 * @param windowMs Window size in milliseconds (default: 1 hour)
 * @returns        `{ allowed: true }` or `{ allowed: false, retryAfterMs }`
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs = 60 * 60 * 1000 // 1 hour default
): { allowed: true } | { allowed: false; retryAfterMs: number } {
  const now = Date.now()

  if (!store.has(key)) {
    store.set(key, { timestamps: [] })
  }

  const entry = store.get(key)!
  pruneWindow(entry, windowMs, now)

  if (entry.timestamps.length >= limit) {
    // Earliest timestamp determines when the window first clears a slot
    const retryAfterMs = (entry.timestamps[0] + windowMs) - now
    return { allowed: false, retryAfterMs: Math.max(0, retryAfterMs) }
  }

  entry.timestamps.push(now)
  return { allowed: true }
}

/**
 * Extract the best available client IP from a Next.js Request.
 *
 * Priority:
 *  1. x-forwarded-for (set by Vercel edge, may be comma-separated list)
 *  2. x-real-ip (set by some proxies)
 *  3. 'unknown' fallback — still rate-limited, just shared across all
 *     unknown-IP callers. Acceptable at this scale.
 */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    // x-forwarded-for can be "client, proxy1, proxy2" — take the first
    return forwarded.split(',')[0].trim()
  }

  const realIp = req.headers.get('x-real-ip')
  if (realIp) return realIp.trim()

  return 'unknown'
}
