import * as fs from 'fs';
import * as path from 'path';
import { BOOK_MAP } from '../packages/shared/src/book-mapping';

interface ASVField {
  field: [number, number, number, number, string];
}

interface ASVData {
  resultset: {
    row: ASVField[];
  };
}

// Map book numbers to book codes (1=Genesis, 2=Exodus, etc.)
const BOOK_NUMBER_TO_CODE: { [key: number]: string } = {
  1: 'GEN', 2: 'EXO', 3: 'LEV', 4: 'NUM', 5: 'DEU', 6: 'JOS', 7: 'JDG', 8: 'RUT',
  9: '1SA', 10: '2SA', 11: '1KI', 12: '2KI', 13: '1CH', 14: '2CH', 15: 'EZR',
  16: 'NEH', 17: 'EST', 18: 'JOB', 19: 'PSA', 20: 'PRO', 21: 'ECC', 22: 'SNG',
  23: 'ISA', 24: 'JER', 25: 'LAM', 26: 'EZK', 27: 'DAN', 28: 'HOS', 29: 'JOL',
  30: 'AMO', 31: 'OBA', 32: 'JON', 33: 'MIC', 34: 'NAM', 35: 'HAB', 36: 'ZEP',
  37: 'HAG', 38: 'ZEC', 39: 'MAL',
  40: 'MAT', 41: 'MRK', 42: 'LUK', 43: 'JHN', 44: 'ACT', 45: 'ROM', 46: '1CO',
  47: '2CO', 48: 'GAL', 49: 'EPH', 50: 'PHP', 51: 'COL', 52: '1TH', 53: '2TH',
  54: '1TI', 55: '2TI', 56: 'TIT', 57: 'PHM', 58: 'HEB', 59: 'JAS', 60: '1PE',
  61: '2PE', 62: '1JN', 63: '2JN', 64: '3JN', 65: 'JUD', 66: 'REV',
};

function convertASVToJSONL(inputPath: string, outputPath: string) {
  console.log(`Reading ASV from ${inputPath}...`);

  let rawData = fs.readFileSync(inputPath, 'utf-8');

  // Remove BOM if present
  if (rawData.charCodeAt(0) === 0xFEFF) {
    rawData = rawData.slice(1);
    console.log('Removed BOM from file');
  }

  const data: ASVData = JSON.parse(rawData);
  console.log(`Found ${data.resultset.row.length} verses`);

  const verses = data.resultset.row.map((row) => {
    const [id, bookNum, chapter, verse, text] = row.field;
    const bookCode = BOOK_NUMBER_TO_CODE[bookNum];

    if (!bookCode) {
      console.error(`Unknown book number: ${bookNum}`);
      return null;
    }

    const bookInfo = BOOK_MAP[bookCode];

    return {
      translation: 'ASV',
      book: bookInfo.name,
      bookCode: bookInfo.code,
      bookOrder: bookInfo.order,
      chapter,
      verse,
      text: text.trim(),
    };
  }).filter(v => v !== null);

  const jsonlContent = verses.map((verse) => JSON.stringify(verse)).join('\n');

  fs.writeFileSync(outputPath, jsonlContent);
  console.log(`✓ Converted ${verses.length} verses to ${outputPath}`);
}

const projectRoot = path.join(__dirname, '..');
const inputPath = path.join(projectRoot, 'data', 'bible', 'asv.json');
const outputPath = path.join(projectRoot, 'data', 'bible', 'asv.jsonl');

if (!fs.existsSync(inputPath)) {
  console.error(`Error: File not found: ${inputPath}`);
  process.exit(1);
}

convertASVToJSONL(inputPath, outputPath);
