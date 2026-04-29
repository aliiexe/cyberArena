/**
 * Server-side Rate Limiter
 *
 * In-memory sliding window rate limiter for API routes.
 * Uses IP address as the key by default.
 *
 * For production, replace with Redis-backed rate limiting.
 */

interface RateLimitEntry {
  timestamps: number[];
}

const store = new Map<string, RateLimitEntry>();

// Cleanup stale entries every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000;

if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      entry.timestamps = entry.timestamps.filter(t => now - t < 60000);
      if (entry.timestamps.length === 0) {
        store.delete(key);
      }
    }
  }, CLEANUP_INTERVAL);
}

export interface RateLimitConfig {
  /** Maximum number of requests in the window */
  maxRequests: number;
  /** Window size in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number; // ms until next allowed request
}

/**
 * Check if a request is within rate limits
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const { maxRequests, windowMs } = config;

  let entry = store.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    store.set(key, entry);
  }

  // Remove timestamps outside the window
  entry.timestamps = entry.timestamps.filter(t => now - t < windowMs);

  if (entry.timestamps.length >= maxRequests) {
    const oldestInWindow = entry.timestamps[0];
    const resetIn = oldestInWindow + windowMs - now;
    return {
      allowed: false,
      remaining: 0,
      resetIn: Math.max(0, resetIn),
    };
  }

  entry.timestamps.push(now);
  return {
    allowed: true,
    remaining: maxRequests - entry.timestamps.length,
    resetIn: 0,
  };
}

/**
 * Get the client IP from request headers (works behind proxies)
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;

  return '127.0.0.1';
}

/* ===== Preset Configurations ===== */

/** Flag submission: 1 attempt per 10 seconds per team */
export const FLAG_SUBMIT_LIMIT: RateLimitConfig = {
  maxRequests: 1,
  windowMs: 10_000,
};

/** Login: 5 attempts per minute per IP */
export const LOGIN_LIMIT: RateLimitConfig = {
  maxRequests: 5,
  windowMs: 60_000,
};

/** Registration: 3 attempts per 5 minutes per IP */
export const REGISTER_LIMIT: RateLimitConfig = {
  maxRequests: 3,
  windowMs: 300_000,
};

/** General API: 60 requests per minute per IP */
export const GENERAL_LIMIT: RateLimitConfig = {
  maxRequests: 60,
  windowMs: 60_000,
};
