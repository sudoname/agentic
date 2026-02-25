/**
 * Complete Bible book mapping for all 66 canonical books
 */

export interface BookInfo {
  code: string;        // 3-letter code (JHN, ROM, GEN, etc.)
  order: number;       // 1-66
  name: string;        // Full name
  testament: 'OT' | 'NT';
  chapters: number;    // Total chapters in the book
  abbrevs: string[];   // Common abbreviations
}

export const BOOK_MAP: Record<string, BookInfo> = {
  // Old Testament
  'GEN': { code: 'GEN', order: 1, name: 'Genesis', testament: 'OT', chapters: 50, abbrevs: ['gn', 'gen', 'genesis'] },
  'EXO': { code: 'EXO', order: 2, name: 'Exodus', testament: 'OT', chapters: 40, abbrevs: ['ex', 'exo', 'exod', 'exodus'] },
  'LEV': { code: 'LEV', order: 3, name: 'Leviticus', testament: 'OT', chapters: 27, abbrevs: ['lv', 'lev', 'leviticus'] },
  'NUM': { code: 'NUM', order: 4, name: 'Numbers', testament: 'OT', chapters: 36, abbrevs: ['nm', 'num', 'numb', 'numbers'] },
  'DEU': { code: 'DEU', order: 5, name: 'Deuteronomy', testament: 'OT', chapters: 34, abbrevs: ['dt', 'deu', 'deut', 'deuteronomy'] },
  'JOS': { code: 'JOS', order: 6, name: 'Joshua', testament: 'OT', chapters: 24, abbrevs: ['jos', 'josh', 'joshua'] },
  'JDG': { code: 'JDG', order: 7, name: 'Judges', testament: 'OT', chapters: 21, abbrevs: ['jdg', 'judg', 'judges'] },
  'RUT': { code: 'RUT', order: 8, name: 'Ruth', testament: 'OT', chapters: 4, abbrevs: ['ru', 'rut', 'ruth'] },
  '1SA': { code: '1SA', order: 9, name: '1 Samuel', testament: 'OT', chapters: 31, abbrevs: ['1sm', '1sa', '1sam', '1samuel', '1 samuel'] },
  '2SA': { code: '2SA', order: 10, name: '2 Samuel', testament: 'OT', chapters: 24, abbrevs: ['2sm', '2sa', '2sam', '2samuel', '2 samuel'] },
  '1KI': { code: '1KI', order: 11, name: '1 Kings', testament: 'OT', chapters: 22, abbrevs: ['1ki', '1kgs', '1kings', '1 kings'] },
  '2KI': { code: '2KI', order: 12, name: '2 Kings', testament: 'OT', chapters: 25, abbrevs: ['2ki', '2kgs', '2kings', '2 kings'] },
  '1CH': { code: '1CH', order: 13, name: '1 Chronicles', testament: 'OT', chapters: 29, abbrevs: ['1ch', '1chr', '1chronicles', '1 chronicles'] },
  '2CH': { code: '2CH', order: 14, name: '2 Chronicles', testament: 'OT', chapters: 36, abbrevs: ['2ch', '2chr', '2chronicles', '2 chronicles'] },
  'EZR': { code: 'EZR', order: 15, name: 'Ezra', testament: 'OT', chapters: 10, abbrevs: ['ezr', 'ezra'] },
  'NEH': { code: 'NEH', order: 16, name: 'Nehemiah', testament: 'OT', chapters: 13, abbrevs: ['ne', 'neh', 'nehemiah'] },
  'EST': { code: 'EST', order: 17, name: 'Esther', testament: 'OT', chapters: 10, abbrevs: ['es', 'est', 'esth', 'esther'] },
  'JOB': { code: 'JOB', order: 18, name: 'Job', testament: 'OT', chapters: 42, abbrevs: ['jb', 'job'] },
  'PSA': { code: 'PSA', order: 19, name: 'Psalms', testament: 'OT', chapters: 150, abbrevs: ['ps', 'psa', 'psalm', 'psalms'] },
  'PRO': { code: 'PRO', order: 20, name: 'Proverbs', testament: 'OT', chapters: 31, abbrevs: ['pr', 'pro', 'prov', 'proverbs'] },
  'ECC': { code: 'ECC', order: 21, name: 'Ecclesiastes', testament: 'OT', chapters: 12, abbrevs: ['ec', 'ecc', 'eccl', 'ecclesiastes'] },
  'SNG': { code: 'SNG', order: 22, name: 'Song of Solomon', testament: 'OT', chapters: 8, abbrevs: ['sg', 'sng', 'song', 'sos', 'song of solomon', 'song of songs'] },
  'ISA': { code: 'ISA', order: 23, name: 'Isaiah', testament: 'OT', chapters: 66, abbrevs: ['is', 'isa', 'isaiah'] },
  'JER': { code: 'JER', order: 24, name: 'Jeremiah', testament: 'OT', chapters: 52, abbrevs: ['je', 'jer', 'jeremiah'] },
  'LAM': { code: 'LAM', order: 25, name: 'Lamentations', testament: 'OT', chapters: 5, abbrevs: ['la', 'lam', 'lamentations'] },
  'EZK': { code: 'EZK', order: 26, name: 'Ezekiel', testament: 'OT', chapters: 48, abbrevs: ['ek', 'ezk', 'ezek', 'ezekiel'] },
  'DAN': { code: 'DAN', order: 27, name: 'Daniel', testament: 'OT', chapters: 12, abbrevs: ['da', 'dan', 'daniel'] },
  'HOS': { code: 'HOS', order: 28, name: 'Hosea', testament: 'OT', chapters: 14, abbrevs: ['ho', 'hos', 'hosea'] },
  'JOL': { code: 'JOL', order: 29, name: 'Joel', testament: 'OT', chapters: 3, abbrevs: ['jl', 'jol', 'joel'] },
  'AMO': { code: 'AMO', order: 30, name: 'Amos', testament: 'OT', chapters: 9, abbrevs: ['am', 'amo', 'amos'] },
  'OBA': { code: 'OBA', order: 31, name: 'Obadiah', testament: 'OT', chapters: 1, abbrevs: ['ob', 'oba', 'obad', 'obadiah'] },
  'JON': { code: 'JON', order: 32, name: 'Jonah', testament: 'OT', chapters: 4, abbrevs: ['jnh', 'jon', 'jonah'] },
  'MIC': { code: 'MIC', order: 33, name: 'Micah', testament: 'OT', chapters: 7, abbrevs: ['mi', 'mic', 'micah'] },
  'NAM': { code: 'NAM', order: 34, name: 'Nahum', testament: 'OT', chapters: 3, abbrevs: ['na', 'nam', 'nah', 'nahum'] },
  'HAB': { code: 'HAB', order: 35, name: 'Habakkuk', testament: 'OT', chapters: 3, abbrevs: ['hb', 'hab', 'habakkuk'] },
  'ZEP': { code: 'ZEP', order: 36, name: 'Zephaniah', testament: 'OT', chapters: 3, abbrevs: ['zp', 'zep', 'zeph', 'zephaniah'] },
  'HAG': { code: 'HAG', order: 37, name: 'Haggai', testament: 'OT', chapters: 2, abbrevs: ['hg', 'hag', 'haggai'] },
  'ZEC': { code: 'ZEC', order: 38, name: 'Zechariah', testament: 'OT', chapters: 14, abbrevs: ['zc', 'zec', 'zech', 'zechariah'] },
  'MAL': { code: 'MAL', order: 39, name: 'Malachi', testament: 'OT', chapters: 4, abbrevs: ['ml', 'mal', 'malachi'] },

  // New Testament
  'MAT': { code: 'MAT', order: 40, name: 'Matthew', testament: 'NT', chapters: 28, abbrevs: ['mt', 'mat', 'matt', 'matthew'] },
  'MRK': { code: 'MRK', order: 41, name: 'Mark', testament: 'NT', chapters: 16, abbrevs: ['mk', 'mrk', 'mark'] },
  'LUK': { code: 'LUK', order: 42, name: 'Luke', testament: 'NT', chapters: 24, abbrevs: ['lk', 'luk', 'luke'] },
  'JHN': { code: 'JHN', order: 43, name: 'John', testament: 'NT', chapters: 21, abbrevs: ['jn', 'jhn', 'john'] },
  'ACT': { code: 'ACT', order: 44, name: 'Acts', testament: 'NT', chapters: 28, abbrevs: ['ac', 'act', 'acts'] },
  'ROM': { code: 'ROM', order: 45, name: 'Romans', testament: 'NT', chapters: 16, abbrevs: ['ro', 'rom', 'romans'] },
  '1CO': { code: '1CO', order: 46, name: '1 Corinthians', testament: 'NT', chapters: 16, abbrevs: ['1co', '1cor', '1corinthians', '1 corinthians'] },
  '2CO': { code: '2CO', order: 47, name: '2 Corinthians', testament: 'NT', chapters: 13, abbrevs: ['2co', '2cor', '2corinthians', '2 corinthians'] },
  'GAL': { code: 'GAL', order: 48, name: 'Galatians', testament: 'NT', chapters: 6, abbrevs: ['ga', 'gal', 'galatians'] },
  'EPH': { code: 'EPH', order: 49, name: 'Ephesians', testament: 'NT', chapters: 6, abbrevs: ['ep', 'eph', 'ephesians'] },
  'PHP': { code: 'PHP', order: 50, name: 'Philippians', testament: 'NT', chapters: 4, abbrevs: ['ph', 'php', 'phil', 'philippians'] },
  'COL': { code: 'COL', order: 51, name: 'Colossians', testament: 'NT', chapters: 4, abbrevs: ['co', 'col', 'colossians'] },
  '1TH': { code: '1TH', order: 52, name: '1 Thessalonians', testament: 'NT', chapters: 5, abbrevs: ['1th', '1thess', '1thessalonians', '1 thessalonians'] },
  '2TH': { code: '2TH', order: 53, name: '2 Thessalonians', testament: 'NT', chapters: 3, abbrevs: ['2th', '2thess', '2thessalonians', '2 thessalonians'] },
  '1TI': { code: '1TI', order: 54, name: '1 Timothy', testament: 'NT', chapters: 6, abbrevs: ['1ti', '1tim', '1timothy', '1 timothy'] },
  '2TI': { code: '2TI', order: 55, name: '2 Timothy', testament: 'NT', chapters: 4, abbrevs: ['2ti', '2tim', '2timothy', '2 timothy'] },
  'TIT': { code: 'TIT', order: 56, name: 'Titus', testament: 'NT', chapters: 3, abbrevs: ['ti', 'tit', 'titus'] },
  'PHM': { code: 'PHM', order: 57, name: 'Philemon', testament: 'NT', chapters: 1, abbrevs: ['pm', 'phm', 'philemon'] },
  'HEB': { code: 'HEB', order: 58, name: 'Hebrews', testament: 'NT', chapters: 13, abbrevs: ['he', 'heb', 'hebrews'] },
  'JAS': { code: 'JAS', order: 59, name: 'James', testament: 'NT', chapters: 5, abbrevs: ['jm', 'jas', 'james'] },
  '1PE': { code: '1PE', order: 60, name: '1 Peter', testament: 'NT', chapters: 5, abbrevs: ['1pe', '1pet', '1peter', '1 peter'] },
  '2PE': { code: '2PE', order: 61, name: '2 Peter', testament: 'NT', chapters: 3, abbrevs: ['2pe', '2pet', '2peter', '2 peter'] },
  '1JN': { code: '1JN', order: 62, name: '1 John', testament: 'NT', chapters: 5, abbrevs: ['1jn', '1john', '1 john'] },
  '2JN': { code: '2JN', order: 63, name: '2 John', testament: 'NT', chapters: 1, abbrevs: ['2jn', '2john', '2 john'] },
  '3JN': { code: '3JN', order: 64, name: '3 John', testament: 'NT', chapters: 1, abbrevs: ['3jn', '3john', '3 john'] },
  'JUD': { code: 'JUD', order: 65, name: 'Jude', testament: 'NT', chapters: 1, abbrevs: ['jd', 'jud', 'jude'] },
  'REV': { code: 'REV', order: 66, name: 'Revelation', testament: 'NT', chapters: 22, abbrevs: ['re', 'rev', 'revelation'] },
};

// Create reverse lookup map for abbreviations
export const ABBREV_TO_CODE: Record<string, string> = {};
Object.values(BOOK_MAP).forEach(book => {
  book.abbrevs.forEach(abbrev => {
    ABBREV_TO_CODE[abbrev.toLowerCase()] = book.code;
  });
});

/**
 * Get book code from any common abbreviation or name
 */
export function getBookCode(input: string): string | null {
  const normalized = input.toLowerCase().trim();
  return ABBREV_TO_CODE[normalized] || null;
}

/**
 * Get full book info by code
 */
export function getBookInfo(code: string): BookInfo | null {
  return BOOK_MAP[code.toUpperCase()] || null;
}
