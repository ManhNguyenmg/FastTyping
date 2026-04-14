/**
 * In-memory sliding window rate limiter.
 * Defense-in-depth: works alongside Cloudflare rate limiting.
 *
 * Usage in API routes:
 *   const limiter = createRateLimiter({ windowMs: 60_000, max: 30 });
 *   // In handler:
 *   const { allowed, remaining } = limiter.check(ip);
 *   if (!allowed) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
 */

interface RateLimiterOptions {
  /** Time window in milliseconds */
  windowMs: number;
  /** Max requests per window */
  max: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const store = new Map<string, RateLimitEntry>();

  // Cleanup stale entries every 60s to prevent memory leak
  if (typeof setInterval !== "undefined") {
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of store) {
        if (now > entry.resetAt) store.delete(key);
      }
    }, 60_000);
  }

  return {
    check(identifier: string): { allowed: boolean; remaining: number } {
      const now = Date.now();
      const existing = store.get(identifier);

      if (!existing || now > existing.resetAt) {
        // New window
        store.set(identifier, { count: 1, resetAt: now + options.windowMs });
        return { allowed: true, remaining: options.max - 1 };
      }

      existing.count += 1;

      if (existing.count > options.max) {
        return { allowed: false, remaining: 0 };
      }

      return { allowed: true, remaining: options.max - existing.count };
    },
  };
}

// ─── Pre-configured limiters for API routes ──────────────────────────

/** /api/results — 30 requests per minute per IP */
export const resultsLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 30,
});

/** /api/profile — 10 requests per minute per IP */
export const profileLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 10,
});
