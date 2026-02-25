import type { BibleReference, NormalizedReference } from './types';
import { getBookCode as getBookCodeFromMapping, getBookInfo } from './book-mapping';

/**
 * Parse a natural language Bible reference into structured data
 *
 * Supports formats:
 * - "John 3:16" -> { book: "JHN", chapter: 3, verse: 16 }
 * - "John 3:16-18" -> { book: "JHN", chapter: 3, verse: 16, endVerse: 18 }
 * - "1 John 2:3" -> { book: "1JN", chapter: 2, verse: 3 }
 * - "Romans 8" -> { book: "ROM", chapter: 8 }
 * - "Genesis 1:1" -> { book: "GEN", chapter: 1, verse: 1 }
 */
export function parseReference(ref: string): BibleReference {
  if (!ref || typeof ref !== 'string') {
    throw new Error('Invalid reference: must be a non-empty string');
  }

  const trimmed = ref.trim();

  // Regex patterns to match various reference formats
  // Pattern 1: Book Chapter:Verse-EndVerse (e.g., "John 3:16-18", "1 John 2:3-5")
  const pattern1 = /^([1-3]?\s*[a-z]+\.?)\s+(\d+):(\d+)-(\d+)$/i;

  // Pattern 2: Book Chapter:Verse (e.g., "John 3:16", "Romans 8:1")
  const pattern2 = /^([1-3]?\s*[a-z]+\.?)\s+(\d+):(\d+)$/i;

  // Pattern 3: Book Chapter (e.g., "John 3", "Romans 8")
  const pattern3 = /^([1-3]?\s*[a-z]+\.?)\s+(\d+)$/i;

  let match: RegExpMatchArray | null = null;
  let bookName: string;
  let chapter: number;
  let verse: number | undefined;
  let endVerse: number | undefined;

  // Try pattern 1: Book Chapter:Verse-EndVerse
  match = trimmed.match(pattern1);
  if (match) {
    bookName = match[1].trim();
    chapter = parseInt(match[2], 10);
    verse = parseInt(match[3], 10);
    endVerse = parseInt(match[4], 10);
  } else {
    // Try pattern 2: Book Chapter:Verse
    match = trimmed.match(pattern2);
    if (match) {
      bookName = match[1].trim();
      chapter = parseInt(match[2], 10);
      verse = parseInt(match[3], 10);
    } else {
      // Try pattern 3: Book Chapter
      match = trimmed.match(pattern3);
      if (match) {
        bookName = match[1].trim();
        chapter = parseInt(match[2], 10);
      } else {
        throw new Error(`Invalid reference format: ${ref}`);
      }
    }
  }

  // Remove periods and extra spaces from book name
  const cleanBookName = bookName.replace(/\./g, '').replace(/\s+/g, ' ').trim();

  // Get book code
  const bookCode = getBookCodeFromMapping(cleanBookName);
  if (!bookCode) {
    throw new Error(`Unknown book: ${bookName}`);
  }

  // Validate chapter and verse numbers
  const bookInfo = getBookInfo(bookCode);
  if (bookInfo && chapter > bookInfo.chapters) {
    throw new Error(`Chapter ${chapter} does not exist in ${bookInfo.name} (max: ${bookInfo.chapters})`);
  }

  if (verse !== undefined && verse < 1) {
    throw new Error(`Invalid verse number: ${verse}`);
  }

  if (endVerse !== undefined && endVerse < verse!) {
    throw new Error(`End verse ${endVerse} must be greater than or equal to start verse ${verse}`);
  }

  return {
    book: bookCode,
    chapter,
    verse,
    endVerse,
  };
}

/**
 * Normalize a Bible reference to the format: BOOK.CHAPTER.VERSE or BOOK.CHAPTER.VERSE-ENDVERSE
 *
 * Examples:
 * - "John 3:16" -> "JHN.3.16"
 * - "John 3:16-18" -> "JHN.3.16-18"
 * - "Romans 8:1" -> "ROM.8.1"
 * - "1 John 2:3-5" -> "1JN.2.3-5"
 * - "Genesis 1" -> "GEN.1"
 */
export function normalizeReference(ref: string): NormalizedReference {
  const parsed = parseReference(ref);

  let normalized: string;

  if (parsed.verse !== undefined) {
    if (parsed.endVerse !== undefined) {
      // Format: BOOK.CHAPTER.VERSE-ENDVERSE
      normalized = `${parsed.book}.${parsed.chapter}.${parsed.verse}-${parsed.endVerse}`;
    } else {
      // Format: BOOK.CHAPTER.VERSE
      normalized = `${parsed.book}.${parsed.chapter}.${parsed.verse}`;
    }
  } else {
    // Format: BOOK.CHAPTER (whole chapter)
    normalized = `${parsed.book}.${parsed.chapter}`;
  }

  return normalized as NormalizedReference;
}

/**
 * Extract all Bible references from a text string
 *
 * Example:
 * "See John 3:16 and Romans 8:1-39 for more details"
 * -> ["John 3:16", "Romans 8:1-39"]
 */
export function extractReferences(text: string): string[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const references: string[] = [];

  // Pattern to match Bible references in text
  // This is a simplified pattern and may need refinement
  const pattern = /([1-3]?\s*[A-Z][a-z]+\.?)\s+(\d+)(?::(\d+))?(?:-(\d+))?/g;

  let match: RegExpMatchArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const fullMatch = match[0];

    // Try to parse it to validate it's a real reference
    try {
      parseReference(fullMatch);
      references.push(fullMatch);
    } catch (error) {
      // Not a valid reference, skip it
      continue;
    }
  }

  return references;
}

/**
 * Check if a reference is a range (has multiple verses)
 */
export function isRangeReference(ref: string | BibleReference): boolean {
  if (typeof ref === 'string') {
    try {
      const parsed = parseReference(ref);
      return parsed.endVerse !== undefined;
    } catch {
      return false;
    }
  }
  return ref.endVerse !== undefined;
}

/**
 * Expand a range reference into individual verse references
 *
 * Example:
 * "John 3:16-18" -> ["JHN.3.16", "JHN.3.17", "JHN.3.18"]
 */
export function expandRangeReference(ref: string): NormalizedReference[] {
  const parsed = parseReference(ref);

  if (!parsed.verse) {
    throw new Error('Cannot expand reference without verse number');
  }

  if (!parsed.endVerse) {
    // Single verse, return as array
    return [normalizeReference(ref)];
  }

  const verses: NormalizedReference[] = [];
  for (let v = parsed.verse; v <= parsed.endVerse; v++) {
    verses.push(`${parsed.book}.${parsed.chapter}.${v}` as NormalizedReference);
  }

  return verses;
}

/**
 * Get a human-readable display format for a reference
 *
 * Example:
 * "JHN.3.16" -> "John 3:16"
 * "ROM.8.1-39" -> "Romans 8:1-39"
 */
export function formatReference(normalizedRef: NormalizedReference): string {
  const parts = normalizedRef.split('.');

  if (parts.length < 2) {
    throw new Error('Invalid normalized reference format');
  }

  const bookCode = parts[0];
  const chapter = parts[1];
  const versePart = parts[2];

  const bookInfo = getBookInfo(bookCode);
  if (!bookInfo) {
    throw new Error(`Unknown book code: ${bookCode}`);
  }

  if (versePart) {
    // Has verse number
    return `${bookInfo.name} ${chapter}:${versePart}`;
  } else {
    // Whole chapter
    return `${bookInfo.name} ${chapter}`;
  }
}

/**
 * Compare two references to determine their relative order
 * Returns negative if ref1 < ref2, 0 if equal, positive if ref1 > ref2
 */
export function compareReferences(ref1: string, ref2: string): number {
  const parsed1 = parseReference(ref1);
  const parsed2 = parseReference(ref2);

  const book1Info = getBookInfo(parsed1.book);
  const book2Info = getBookInfo(parsed2.book);

  if (!book1Info || !book2Info) {
    throw new Error('Invalid book codes');
  }

  // Compare by book order
  if (book1Info.order !== book2Info.order) {
    return book1Info.order - book2Info.order;
  }

  // Same book, compare by chapter
  if (parsed1.chapter !== parsed2.chapter) {
    return parsed1.chapter - parsed2.chapter;
  }

  // Same chapter, compare by verse
  const verse1 = parsed1.verse || 0;
  const verse2 = parsed2.verse || 0;

  return verse1 - verse2;
}
