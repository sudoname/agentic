#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';
import { prisma } from '../src/index';
import { getBookInfo } from '../../shared/src/book-mapping';

interface VerseData {
  translation: string;
  book: string;
  bookCode: string;
  bookOrder: number;
  chapter: number;
  verse: number;
  text: string;
}

async function importBibleTranslation(translationCode: string) {
  // Go up to project root from packages/database
  const projectRoot = path.join(__dirname, '../../..');
  const jsonlPath = path.join(projectRoot, 'data', 'bible', `${translationCode.toLowerCase()}.jsonl`);

  if (!fs.existsSync(jsonlPath)) {
    console.error(`Error: File not found: ${jsonlPath}`);
    process.exit(1);
  }

  console.log(`\nImporting ${translationCode} translation from: ${jsonlPath}`);
  console.log('='.repeat(60));

  // Read JSONL file
  const fileContent = fs.readFileSync(jsonlPath, 'utf-8');
  const lines = fileContent.trim().split('\n');
  const verses: VerseData[] = lines.map(line => JSON.parse(line));

  console.log(`Total verses to import: ${verses.length}`);

  // First, ensure all books exist in the bible_books table
  console.log('\nStep 1: Creating/updating Bible books...');
  const uniqueBooks = new Map<string, VerseData>();
  verses.forEach(v => {
    if (!uniqueBooks.has(v.bookCode)) {
      uniqueBooks.set(v.bookCode, v);
    }
  });

  for (const [bookCode, verseData] of uniqueBooks) {
    const bookInfo = getBookInfo(bookCode);
    if (!bookInfo) {
      console.warn(`Warning: No book info found for ${bookCode}`);
      continue;
    }

    await prisma.bibleBook.upsert({
      where: { code: bookCode },
      update: {},
      create: {
        code: bookCode,
        name: bookInfo.name,
        order: bookInfo.order,
        testament: bookInfo.testament,
        chapters: bookInfo.chapters,
      },
    });
  }

  console.log(`✅ Processed ${uniqueBooks.size} books`);

  // Step 2: Import verses in batches
  console.log('\nStep 2: Importing verses...');
  const batchSize = 1000;
  let imported = 0;
  let skipped = 0;

  for (let i = 0; i < verses.length; i += batchSize) {
    const batch = verses.slice(i, i + batchSize);

    try {
      // Use createMany with skipDuplicates to handle existing verses gracefully
      const result = await prisma.bibleVerse.createMany({
        data: batch.map(v => ({
          translation: v.translation,
          bookCode: v.bookCode,
          chapter: v.chapter,
          verse: v.verse,
          text: v.text,
        })),
        skipDuplicates: true,
      });

      imported += result.count;
      const progress = Math.min(i + batchSize, verses.length);
      process.stdout.write(`\r  Progress: ${progress}/${verses.length} verses (${((progress / verses.length) * 100).toFixed(1)}%)`);
    } catch (error) {
      console.error(`\nError importing batch starting at ${i}:`, error);
      skipped += batch.length;
    }
  }

  console.log(`\n\n✅ Import complete!`);
  console.log(`  Imported: ${imported} verses`);
  console.log(`  Skipped: ${skipped} verses (duplicates or errors)`);

  // Verify import
  const count = await prisma.bibleVerse.count({
    where: { translation: translationCode },
  });

  console.log(`\nVerification: ${count} verses in database for ${translationCode}`);
}

// Main execution
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error('Usage: tsx import-bible.ts --translation=<code>');
  console.error('Example: tsx import-bible.ts --translation=kjv');
  process.exit(1);
}

const translationArg = args.find(arg => arg.startsWith('--translation='));
if (!translationArg) {
  console.error('Error: --translation argument required');
  process.exit(1);
}

const translationCode = translationArg.split('=')[1].toUpperCase();

importBibleTranslation(translationCode)
  .then(() => {
    console.log('\n✅ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Import failed:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
