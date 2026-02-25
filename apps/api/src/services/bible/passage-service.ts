import { prisma } from '@agentic-church/database';
import { parseReference, normalizeReference } from '@agentic-church/shared/src/utils';
import { getRedisClient, CacheKeys, CacheTTL } from '../redis/redis-client';

export interface BibleVerseData {
  bookCode: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface PassageResult {
  refKey: string;
  translation: string;
  verses: BibleVerseData[];
  source: 'redis' | 'db-cache' | 'db';
}

/**
 * Fetches a Bible passage with multi-layer caching:
 * 1. Check Redis cache
 * 2. Check BiblePassageCache table
 * 3. Fetch from BibleVerse table
 */
export async function getPassage(
  reference: string,
  translation: string = 'KJV'
): Promise<PassageResult> {
  const refKey = normalizeReference(reference);
  const parsed = parseReference(reference);

  // Layer 1: Check Redis cache
  try {
    const redis = getRedisClient();
    const cacheKey = CacheKeys.biblePassage(translation, refKey);
    const cached = await redis.get(cacheKey);

    if (cached) {
      const verses = JSON.parse(cached) as BibleVerseData[];
      return {
        refKey,
        translation,
        verses,
        source: 'redis',
      };
    }
  } catch (error) {
    console.error('Redis cache error:', error);
    // Continue to next layer if Redis fails
  }

  // Layer 2: Check BiblePassageCache table
  try {
    const dbCache = await prisma.biblePassageCache.findUnique({
      where: {
        refKey_translation: {
          refKey,
          translation,
        },
      },
    });

    if (dbCache) {
      const verses = dbCache.passage as BibleVerseData[];

      // Update access count and last accessed
      await prisma.biblePassageCache.update({
        where: { id: dbCache.id },
        data: {
          accessCount: { increment: 1 },
          lastAccessed: new Date(),
        },
      });

      // Store in Redis for future requests
      try {
        const redis = getRedisClient();
        const cacheKey = CacheKeys.biblePassage(translation, refKey);
        await redis.setex(
          cacheKey,
          CacheTTL.biblePassage,
          JSON.stringify(verses)
        );
      } catch (error) {
        console.error('Failed to cache in Redis:', error);
      }

      return {
        refKey,
        translation,
        verses,
        source: 'db-cache',
      };
    }
  } catch (error) {
    console.error('Database cache error:', error);
    // Continue to next layer if DB cache fails
  }

  // Layer 3: Fetch from BibleVerse table
  const startVerse = parsed.verse || 1;
  const endVerse = parsed.endVerse || parsed.verse || 999;

  const dbVerses = await prisma.bibleVerse.findMany({
    where: {
      translation,
      bookCode: parsed.book,
      chapter: parsed.chapter,
      verse: {
        gte: startVerse,
        lte: endVerse,
      },
    },
    orderBy: [{ chapter: 'asc' }, { verse: 'asc' }],
  });

  const verses: BibleVerseData[] = dbVerses.map((v) => ({
    bookCode: v.bookCode,
    chapter: v.chapter,
    verse: v.verse,
    text: v.text,
  }));

  // Store in BiblePassageCache
  try {
    await prisma.biblePassageCache.create({
      data: {
        refKey,
        translation,
        passage: verses,
        accessCount: 1,
        lastAccessed: new Date(),
      },
    });
  } catch (error) {
    console.error('Failed to cache in database:', error);
  }

  // Store in Redis
  try {
    const redis = getRedisClient();
    const cacheKey = CacheKeys.biblePassage(translation, refKey);
    await redis.setex(
      cacheKey,
      CacheTTL.biblePassage,
      JSON.stringify(verses)
    );
  } catch (error) {
    console.error('Failed to cache in Redis:', error);
  }

  return {
    refKey,
    translation,
    verses,
    source: 'db',
  };
}

/**
 * Fetches a passage across multiple translations for comparison
 */
export async function compareTranslations(
  reference: string,
  translations: string[] = ['KJV', 'ASV', 'WEB']
): Promise<{ [translation: string]: PassageResult }> {
  const refKey = normalizeReference(reference);

  // Check Redis cache for comparison
  try {
    const redis = getRedisClient();
    const cacheKey = CacheKeys.bibleCompare(refKey, translations);
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.error('Redis cache error for comparison:', error);
  }

  // Fetch each translation
  const results: { [translation: string]: PassageResult } = {};

  for (const translation of translations) {
    results[translation] = await getPassage(reference, translation);
  }

  // Cache the comparison result
  try {
    const redis = getRedisClient();
    const cacheKey = CacheKeys.bibleCompare(refKey, translations);
    await redis.setex(
      cacheKey,
      CacheTTL.bibleCompare,
      JSON.stringify(results)
    );
  } catch (error) {
    console.error('Failed to cache comparison in Redis:', error);
  }

  return results;
}

/**
 * Invalidates cache for a specific passage
 */
export async function invalidatePassageCache(
  reference: string,
  translation: string
): Promise<void> {
  const refKey = normalizeReference(reference);

  // Remove from Redis
  try {
    const redis = getRedisClient();
    const cacheKey = CacheKeys.biblePassage(translation, refKey);
    await redis.del(cacheKey);
  } catch (error) {
    console.error('Failed to invalidate Redis cache:', error);
  }

  // Remove from database cache
  try {
    await prisma.biblePassageCache.deleteMany({
      where: {
        refKey,
        translation,
      },
    });
  } catch (error) {
    console.error('Failed to invalidate database cache:', error);
  }
}
