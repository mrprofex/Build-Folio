import type { NextRequest } from 'next/server';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 5;

interface RateLimitEntry {
  attempts: number[];
}

declare global {
  var __buildfolioRateLimits: Map<string, RateLimitEntry> | undefined;
}

function getRateLimitStore(): Map<string, RateLimitEntry> {
  if (!globalThis.__buildfolioRateLimits) {
    globalThis.__buildfolioRateLimits = new Map();
  }
  return globalThis.__buildfolioRateLimits;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const store = getRateLimitStore();
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  const entry = store.get(key) ?? { attempts: [] };
  entry.attempts = entry.attempts.filter((ts) => ts > windowStart);

  if (entry.attempts.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const oldest = entry.attempts[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    store.set(key, entry);
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(key: string): void {
  const store = getRateLimitStore();
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const entry = store.get(key) ?? { attempts: [] };
  entry.attempts = entry.attempts.filter((ts) => ts > windowStart);
  entry.attempts.push(now);
  store.set(key, entry);
}

export function clearLoginRateLimit(key: string): void {
  getRateLimitStore().delete(key);
}

/**
 * Verifies same-origin requests on mutating endpoints (CSRF protection).
 * Accepts requests whose Origin host matches X-Forwarded-Host or Host.
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const secFetchSite = request.headers.get('sec-fetch-site');

  if (secFetchSite && secFetchSite === 'cross-site') {
    // Allow same-origin requests inside preview iframes when Origin explicitly matches Host.
    if (!origin) return false;
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();

  if (!origin) {
    const requestedWith = request.headers.get('x-requested-with');
    return requestedWith === 'Buildfolio';
  }

  if (!host) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host.toLowerCase();
  } catch {
    return false;
  }
}

export function getPgErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const direct = (error as { code?: unknown }).code;
  if (typeof direct === 'string') return direct;
  const cause = (error as { cause?: unknown }).cause;
  if (cause && typeof cause === 'object') {
    const nested = (cause as { code?: unknown }).code;
    if (typeof nested === 'string') return nested;
  }
  return undefined;
}
