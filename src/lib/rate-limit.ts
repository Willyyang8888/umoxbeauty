type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitBucket>();

export function checkRateLimit(key: string, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  buckets.set(key, existing);

  return { allowed: true, remaining: Math.max(limit - existing.count, 0) };
}

export function checkRateLimitReturnWait(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterMs: 0, remaining: limit - 1 };
  }

  if (existing.count >= limit) {
    const retryAfterMs = Math.max(existing.resetAt - now, 0);
    return { allowed: false, retryAfterMs, remaining: 0 };
  }

  existing.count += 1;
  buckets.set(key, existing);

  return { allowed: true, retryAfterMs: 0, remaining: Math.max(limit - existing.count, 0) };
}

export function clearRateLimit(key: string) {
  buckets.delete(key);
}

(function startPeriodicCleanup() {
  const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;

  function cleanup() {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }

  function schedule() {
    setTimeout(() => {
      try {
        cleanup();
      } finally {
        schedule();
      }
    }, CLEANUP_INTERVAL_MS);
  }

  schedule();
})();
