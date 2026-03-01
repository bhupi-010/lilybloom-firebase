import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL?.trim();
const isRedisConfigured = Boolean(REDIS_URL && REDIS_URL.length > 0);

/** True when Redis is configured and connected; false when disabled (e.g. no REDIS_URL on Render). */
export const isRedisAvailable = (): boolean => isRedisConfigured;

/** No-op Redis-like client when REDIS_URL is not set (e.g. production without Redis). */
const noopRedis = {
  ping: () => Promise.resolve("PONG"),
  get: () => Promise.resolve(null),
  set: () => Promise.resolve("OK"),
  setex: () => Promise.resolve("OK"),
  on: () => noopRedis,
} as unknown as Redis;

const redis: Redis = isRedisConfigured
  ? (() => {
      const client = new Redis(REDIS_URL!);
      client
        .on("connect", () => console.log("✅ Connected to Redis"))
        .on("error", (err) => console.error("❌ Redis error:", err));
      return client;
    })()
  : noopRedis;

if (!isRedisConfigured) {
  console.log(
    "ℹ️ Redis disabled (REDIS_URL not set). Sessions use memory; token blacklist and report cache are no-op."
  );
}

export default redis;
