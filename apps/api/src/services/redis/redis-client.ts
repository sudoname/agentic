import Redis from 'ioredis';

let redisClient: Redis | null = null;

export function getRedisClient(): Redis {
  if (!redisClient) {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      console.log('Redis client connected');
    });
  }

  return redisClient;
}

export async function closeRedisClient(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}

/**
 * Cache keys are structured as:
 * - bible:passage:{translation}:{refKey} - Bible passage cache
 * - bible:compare:{refKey}:{translations} - Translation comparison cache
 * - rate:chat:{userId} - Chat rate limiting
 * - rate:ai:{userId} - AI request rate limiting
 * - rate:ai:room:{roomId} - Room AI rate limiting
 * - rate:study_plan:{userId} - Study plan generation cooldown
 */
export const CacheKeys = {
  biblePassage: (translation: string, refKey: string) =>
    `bible:passage:${translation}:${refKey}`,

  bibleCompare: (refKey: string, translations: string[]) =>
    `bible:compare:${refKey}:${translations.sort().join(',')}`,

  rateChatUser: (userId: string) =>
    `rate:chat:${userId}`,

  rateAiUser: (userId: string) =>
    `rate:ai:${userId}`,

  rateAiRoom: (roomId: string) =>
    `rate:ai:room:${roomId}`,

  rateStudyPlan: (userId: string) =>
    `rate:study_plan:${userId}`,
};

/**
 * Cache TTL values in seconds
 */
export const CacheTTL = {
  biblePassage: 86400, // 24 hours
  bibleCompare: 86400, // 24 hours
  rateLimitWindow: 300, // 5 minutes
  studyPlanCooldown: 120, // 2 minutes
};
