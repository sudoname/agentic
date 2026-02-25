#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';
import { getBookCode, getBookInfo } from '../packages/shared/src/book-mapping';

interface BibleBook {
  abbrev: string;
  chapters: string[][];
}

interface VerseOutput {
  translation: string;
  book: string;
  bookCode: string;
  bookOrder: number;
  chapter: number;
  verse: number;
  text: string;
}

function convertBibleToJSONL(inputPath: string, outputPath: string, translationCode: string) {
  console.log(`Converting ${inputPath} to ${outputPath}...`);

  // Read the JSON file and remove BOM if present
  let rawData = fs.readFileSync(inputPath, 'utf-8');
  if (rawData.charCodeAt(0) === 0xFEFF) {
    rawData = rawData.slice(1); // Remove BOM
  }
  const bibleData: BibleBook[] = JSON.parse(rawData);

  const verses: VerseOutput[] = [];
  let totalVerses = 0;

  // Process each book
  for (const book of bibleData) {
    const bookCode = getBookCode(book.abbrev);

    if (!bookCode) {
      console.warn(`Warning: Unknown book abbreviation: ${book.abbrev}`);
      continue;
    }

    const bookInfo = getBookInfo(bookCode);
    if (!bookInfo) {
      console.warn(`Warning: No info found for book code: ${bookCode}`);
      continue;
    }

    // Process each chapter
    for (let chapterIndex = 0; chapterIndex < book.chapters.length; chapterIndex++) {
      const chapterNumber = chapterIndex + 1;
      const chapterVerses = book.chapters[chapterIndex];

      // Process each verse
      for (let verseIndex = 0; verseIndex < chapterVerses.length; verseIndex++) {
        const verseNumber = verseIndex + 1;
        const verseText = chapterVerses[verseIndex];

        verses.push({
          translation: translationCode,
          book: bookInfo.name,
          bookCode: bookInfo.code,
          bookOrder: bookInfo.order,
          chapter: chapterNumber,
          verse: verseNumber,
          text: verseText
        });

        totalVerses++;
      }
    }

    console.log(`  Processed ${bookInfo.name} (${bookCode}): ${book.chapters.length} chapters`);
  }

  // Write JSONL file (one JSON object per line)
  const jsonlContent = verses.map(v => JSON.stringify(v)).join('\n');
  fs.writeFileSync(outputPath, jsonlContent, 'utf-8');

  console.log(`✅ Conversion complete!`);
  console.log(`  Total verses: ${totalVerses}`);
  console.log(`  Output file: ${outputPath}`);
  console.log(`  File size: ${(fs.statSync(outputPath).size / 1024 / 1024).toFixed(2)} MB`);
}

// Main execution
const args = process.argv.slice(2);

if (args.length < 3) {
  console.error('Usage: tsx convert-bible-to-jsonl.ts <input.json> <output.jsonl> <translation-code>');
  console.error('Example: tsx convert-bible-to-jsonl.ts en_kjv.json kjv.jsonl KJV');
  process.exit(1);
}

const [inputPath, outputPath, translationCode] = args;

if (!fs.existsSync(inputPath)) {
  console.error(`Error: Input file not found: ${inputPath}`);
  process.exit(1);
}

try {
  convertBibleToJSONL(inputPath, outputPath, translationCode.toUpperCase());
} catch (error) {
  console.error('Error during conversion:', error);
  process.exit(1);
}
