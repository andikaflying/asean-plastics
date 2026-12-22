import 'server-only';
import type { NextRequest } from 'next/server';

type RateLimitOptions = {
  maxRequests: number;
  windowMs: number;
};

/**
 * MOCK: in-memory sliding window, per server instance. It resets on restart
 * and is not shared across serverless instances — use the host's limiter in
 * production. The client IP comes from `x-forwarded-for`, which is only
 * trustworthy behind a proxy that overwrites it.
 */
const requestTimestampsByClient = new Map<string, number[]>();

const SWEEP_THRESHOLD = 1000;
const MAX_TRACKED_CLIENTS = 10_000;

function getClientKey(request: NextRequest): string {
  // Never trust the left-most `x-forwarded-for` hop: clients control it. Prefer
  // headers the platform sets itself, then the right-most (proxy-appended) hop.
  const platformIp =
    request.headers.get('x-real-ip') || request.headers.get('x-vercel-forwarded-for');
  if (platformIp) return platformIp.trim();

  return request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown';
}

export function isRateLimited(
  request: NextRequest,
  scope: string,
  { maxRequests, windowMs }: RateLimitOptions,
): boolean {
  const now = Date.now();

  // Bound memory: once the map is large, drop clients with no recent requests.
  if (requestTimestampsByClient.size > SWEEP_THRESHOLD) {
    for (const [storedKey, timestamps] of requestTimestampsByClient) {
      if (timestamps.every((timestamp) => now - timestamp >= windowMs)) {
        requestTimestampsByClient.delete(storedKey);
      }
    }
  }
  while (requestTimestampsByClient.size >= MAX_TRACKED_CLIENTS) {
    const oldestKey = requestTimestampsByClient.keys().next().value;
    if (oldestKey === undefined) break;
    requestTimestampsByClient.delete(oldestKey);
  }

  const key = `${scope}:${getClientKey(request)}`;
  const recentTimestamps = (requestTimestampsByClient.get(key) ?? []).filter(
    (timestamp) => now - timestamp < windowMs,
  );

  if (recentTimestamps.length >= maxRequests) {
    requestTimestampsByClient.set(key, recentTimestamps);
    return true;
  }

  requestTimestampsByClient.set(key, [...recentTimestamps, now]);
  return false;
}
