// Limits analyses per IP per day so nobody can burn the Gemini budget.
// With Upstash Redis env vars set (free tier) the limit is shared across all serverless
// instances; without them it falls back to an in-memory counter per instance, which is
// fine for local development and very low traffic.
import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const DAILY_LIMIT = Number(process.env.DAILY_ANALYSES_PER_IP || 5);
const DAY_MS = 24 * 60 * 60 * 1000;

export type RateLimitResult = { allowed: boolean; remaining: number };

const upstash =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.fixedWindow(DAILY_LIMIT, "1 d"),
        prefix: "stylist-analyze",
      })
    : null;

const memory = new Map<string, { count: number; resetAt: number }>();

function checkMemory(key: string, now: number): RateLimitResult {
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + DAY_MS });
    return { allowed: true, remaining: DAILY_LIMIT - 1 };
  }
  if (entry.count >= DAILY_LIMIT) return { allowed: false, remaining: 0 };
  entry.count += 1;
  return { allowed: true, remaining: DAILY_LIMIT - entry.count };
}

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  if (upstash) {
    const r = await upstash.limit(ip);
    return { allowed: r.success, remaining: r.remaining };
  }
  return checkMemory(ip, Date.now());
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}
