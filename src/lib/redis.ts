import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  const client = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
    lazyConnect: true,
    retryStrategy(times) {
      if (times > 3) return null;
      return Math.min(times * 200, 1000);
    },
  });

  client.on("error", () => {
    // Graceful degradation: Postgres remains source of truth for XP/leaderboards.
  });

  return client;
}

export function getRedis(): Redis | null {
  if (globalForRedis.redis) {
    return globalForRedis.redis;
  }
  const client = createRedisClient();
  if (client && process.env.NODE_ENV !== "production") {
    globalForRedis.redis = client;
  }
  return client;
}

export async function withRedis<T>(fn: (client: Redis) => Promise<T>): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;
  try {
    if (client.status === "wait") {
      await client.connect();
    }
    return await fn(client);
  } catch {
    return null;
  }
}
