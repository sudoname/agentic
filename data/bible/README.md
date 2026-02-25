# Bible Data Directory

This directory contains Bible translation data in JSONL (JSON Lines) format.

## Required Files

You need to create these files before running the import scripts:

- `kjv.jsonl` - King James Version (public domain)
- `asv.jsonl` - American Standard Version (public domain)
- `web.jsonl` - World English Bible (public domain)

## JSONL Format

Each line must be a valid JSON object with this structure:

```json
{
  "translation": "KJV",
  "book": "John",
  "bookCode": "JHN",
  "bookOrder": 43,
  "chapter": 3,
  "verse": 16,
  "text": "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."
}
```

### Field Descriptions

- `translation` (string) - Translation code: KJV, ASV, WEB, etc.
- `book` (string) - Full book name: Genesis, Exodus, John, etc.
- `bookCode` (string) - 3-letter book code: GEN, EXO, JHN, ROM, etc.
- `bookOrder` (number) - Book order 1-66 (Genesis=1, Revelation=66)
- `chapter` (number) - Chapter number
- `verse` (number) - Verse number
- `text` (string) - The verse text

## Book Codes Reference

### Old Testament (1-39)
- GEN (1) - Genesis
- EXO (2) - Exodus
- LEV (3) - Leviticus
- NUM (4) - Numbers
- DEU (5) - Deuteronomy
- ... (complete list needed)

### New Testament (40-66)
- MAT (40) - Matthew
- MRK (41) - Mark
- LUK (42) - Luke
- JHN (43) - John
- ACT (44) - Acts
- ROM (45) - Romans
- ... (complete list needed)

## Where to Get Public Domain Bible Texts

### Option 1: Sacred Texts Archive
- KJV: https://www.sacred-texts.com/bib/kjv/
- ASV: https://www.sacred-texts.com/bib/asv/

### Option 2: Bible Gateway (for reference)
- https://www.biblegateway.com/

### Option 3: API Sources
- https://scripture.api.bible/ (requires free API key)
- https://api.esv.org/ (ESV is NOT public domain, but useful for format reference)

## Converting to JSONL

You'll need to write a conversion script to transform downloaded data into the JSONL format above.

Example conversion script structure:

```javascript
const fs = require('fs');

// Assuming you have the data in some format (XML, JSON, etc.)
const verses = parseYourSourceData();

const output = verses.map(verse => JSON.stringify({
  translation: 'KJV',
  book: verse.bookName,
  bookCode: getBookCode(verse.bookName),
  bookOrder: getBookOrder(verse.bookName),
  chapter: verse.chapter,
  verse: verse.verse,
  text: verse.text
})).join('\n');

fs.writeFileSync('kjv.jsonl', output);
```

## Import Commands

After creating the JSONL files:

```bash
# From project root
pnpm db:import:bible:kjv
pnpm db:import:bible:asv
pnpm db:import:bible:web
```

## File Size Expectations

- KJV: ~31,000 verses, ~4-5 MB
- ASV: ~31,000 verses, ~4-5 MB
- WEB: ~31,000 verses, ~4-5 MB

Total: ~12-15 MB of text data

## Notes

- These files are gitignored by default
- You can commit them if you want to share the data with your team
- Ensure you only use public domain translations to avoid copyright issues
