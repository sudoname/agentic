# @agentic-church/shared

Shared types, utilities, and business logic for the Agentic Church platform.

## Features

### Bible Reference Parser

Comprehensive Bible reference parsing and normalization system.

#### Functions

##### `parseReference(ref: string): BibleReference`

Parse a natural language Bible reference into structured data.

```typescript
import { parseReference } from '@agentic-church/shared';

// Single verse
parseReference('John 3:16');
// -> { book: "JHN", chapter: 3, verse: 16 }

// Verse range
parseReference('Romans 8:1-39');
// -> { book: "ROM", chapter: 8, verse: 1, endVerse: 39 }

// Whole chapter
parseReference('Genesis 1');
// -> { book: "GEN", chapter: 1 }

// Works with abbreviations and numbered books
parseReference('1 John 2:3');
parseReference('jn 3:16');  // Case insensitive
```

##### `normalizeReference(ref: string): NormalizedReference`

Normalize a reference to standard format: `BOOK.CHAPTER.VERSE` or `BOOK.CHAPTER.VERSE-ENDVERSE`

```typescript
import { normalizeReference } from '@agentic-church/shared';

normalizeReference('John 3:16');
// -> "JHN.3.16"

normalizeReference('Romans 8:1-39');
// -> "ROM.8.1-39"

normalizeReference('1 Corinthians 13:4-8');
// -> "1CO.13.4-8"
```

##### `extractReferences(text: string): string[]`

Extract all Bible references from a text string.

```typescript
import { extractReferences } from '@agentic-church/shared';

const text = "Read John 3:16 and Romans 8:1-39 for more details";
extractReferences(text);
// -> ["John 3:16", "Romans 8:1-39"]
```

##### `expandRangeReference(ref: string): NormalizedReference[]`

Expand a range reference into individual verse references.

```typescript
import { expandRangeReference } from '@agentic-church/shared';

expandRangeReference('John 3:16-18');
// -> ["JHN.3.16", "JHN.3.17", "JHN.3.18"]
```

##### `formatReference(normalizedRef: NormalizedReference): string`

Convert a normalized reference back to human-readable format.

```typescript
import { formatReference } from '@agentic-church/shared';

formatReference('JHN.3.16');
// -> "John 3:16"

formatReference('ROM.8.1-39');
// -> "Romans 8:1-39"
```

##### `compareReferences(ref1: string, ref2: string): number`

Compare two references to determine their relative order in the Bible.

```typescript
import { compareReferences } from '@agentic-church/shared';

compareReferences('John 3:16', 'John 3:17');
// -> negative (ref1 < ref2)

compareReferences('Genesis 1:1', 'Exodus 1:1');
// -> negative (Genesis comes before Exodus)

compareReferences('Romans 8:1', 'Romans 8:1');
// -> 0 (equal)
```

##### `isRangeReference(ref: string | BibleReference): boolean`

Check if a reference represents a range of verses.

```typescript
import { isRangeReference } from '@agentic-church/shared';

isRangeReference('John 3:16-18');
// -> true

isRangeReference('John 3:16');
// -> false
```

### Book Mapping

##### `getBookCode(input: string): string | null`

Get the 3-letter book code from various input formats.

```typescript
import { getBookCode } from '@agentic-church/shared';

getBookCode('john');      // -> "JHN"
getBookCode('jn');        // -> "JHN"
getBookCode('1 john');    // -> "1JN"
getBookCode('romans');    // -> "ROM"
```

##### `getBookInfo(code: string): BookInfo | null`

Get full information about a book by its code.

```typescript
import { getBookInfo } from '@agentic-church/shared';

getBookInfo('JHN');
// -> {
//   code: "JHN",
//   order: 43,
//   name: "John",
//   testament: "NT",
//   chapters: 21,
//   abbrevs: ["jn", "jhn", "john"]
// }
```

## Supported Book Formats

The parser recognizes all 66 canonical Bible books with various abbreviations:

- **Full names**: Genesis, Exodus, John, Romans, etc.
- **Common abbreviations**: Gen, Ex, Jn, Rom, etc.
- **Short codes**: GEN, EXO, JHN, ROM, etc.
- **Numbered books**: 1 John, 2 Corinthians, 3 John, etc.
- **Case insensitive**: john, JOHN, John all work

## Reference Formats

Supported reference formats:

- `Book Chapter:Verse` - John 3:16
- `Book Chapter:Verse-EndVerse` - Romans 8:1-39
- `Book Chapter` - Genesis 1 (whole chapter)
- Case insensitive book names
- Flexible spacing
- Periods allowed (Jn. 3:16)

## Error Handling

All functions throw descriptive errors for invalid input:

```typescript
try {
  parseReference('InvalidBook 1:1');
} catch (error) {
  // Error: Unknown book: InvalidBook
}

try {
  parseReference('John 999:1');
} catch (error) {
  // Error: Chapter 999 does not exist in John (max: 21)
}
```

## Testing

Run the test suite:

```bash
pnpm exec tsx scripts/test-reference-parser.ts
```

## Usage in AI Citation Enforcement

The reference parser is designed to support AI citation enforcement:

1. Extract references from AI responses using `extractReferences()`
2. Normalize them using `normalizeReference()`
3. Query the database for the actual verse text
4. Verify the AI's quote matches the biblical text
5. Store citations in the `citations` table with normalized references
