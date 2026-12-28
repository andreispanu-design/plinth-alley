import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const upstashConfigured = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
)

// 10 requests per 10s per identifier (e.g. per user id or IP) — tune as needed.
// `null` when Upstash env vars are absent, so callers can skip rate limiting
// during local setup instead of crashing. Set the vars before deploying.
export const ratelimit = upstashConfigured
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(10, '10 s'),
      analytics: true,
    })
  : null
