#!/usr/bin/env tsx

import {
  parseReference,
  normalizeReference,
  extractReferences,
  expandRangeReference,
  formatReference,
  compareReferences,
  isRangeReference,
} from '../packages/shared/src/utils';

console.log('='.repeat(60));
console.log('Bible Reference Parser Tests');
console.log('='.repeat(60));

// Test 1: Basic parsing
console.log('\n1. Basic Parsing Tests:');
console.log('------------------------');

const testCases = [
  'John 3:16',
  'Romans 8:1',
  '1 John 2:3',
  'Genesis 1:1',
  'Revelation 22:21',
];

testCases.forEach(ref => {
  try {
    const parsed = parseReference(ref);
    console.log(`✅ "${ref}" -> ${JSON.stringify(parsed)}`);
  } catch (error) {
    console.log(`❌ "${ref}" -> Error: ${error.message}`);
  }
});

// Test 2: Range parsing
console.log('\n2. Range Parsing Tests:');
console.log('------------------------');

const rangeCases = [
  'John 3:16-18',
  'Romans 8:1-39',
  'Psalm 23:1-6',
];

rangeCases.forEach(ref => {
  try {
    const parsed = parseReference(ref);
    console.log(`✅ "${ref}" -> ${JSON.stringify(parsed)}`);
  } catch (error) {
    console.log(`❌ "${ref}" -> Error: ${error.message}`);
  }
});

// Test 3: Normalization
console.log('\n3. Normalization Tests:');
console.log('------------------------');

const normalizeCases = [
  'John 3:16',
  'John 3:16-18',
  'Romans 8',
  '1 Corinthians 13:4-8',
  'jn 3:16',
  'rom 8:1',
];

normalizeCases.forEach(ref => {
  try {
    const normalized = normalizeReference(ref);
    console.log(`✅ "${ref}" -> "${normalized}"`);
  } catch (error) {
    console.log(`❌ "${ref}" -> Error: ${error.message}`);
  }
});

// Test 4: Extract references from text
console.log('\n4. Extract References from Text:');
console.log('----------------------------------');

const textSamples = [
  'See John 3:16 for more info',
  'Read Romans 8:1-39 and Ephesians 2:8-9',
  'The verse in Genesis 1:1 is foundational',
];

textSamples.forEach(text => {
  const refs = extractReferences(text);
  console.log(`Text: "${text}"`);
  console.log(`  Found: ${refs.length > 0 ? refs.join(', ') : 'none'}`);
});

// Test 5: Expand range references
console.log('\n5. Expand Range References:');
console.log('-----------------------------');

const expandCases = [
  'John 3:16-18',
  'Romans 8:1-3',
];

expandCases.forEach(ref => {
  try {
    const expanded = expandRangeReference(ref);
    console.log(`"${ref}" ->`);
    expanded.forEach(v => console.log(`  ${v}`));
  } catch (error) {
    console.log(`❌ "${ref}" -> Error: ${error.message}`);
  }
});

// Test 6: Format normalized references
console.log('\n6. Format Normalized References:');
console.log('----------------------------------');

const formatCases = [
  'JHN.3.16',
  'ROM.8.1-39',
  'GEN.1',
];

formatCases.forEach(ref => {
  try {
    const formatted = formatReference(ref as any);
    console.log(`"${ref}" -> "${formatted}"`);
  } catch (error) {
    console.log(`❌ "${ref}" -> Error: ${error.message}`);
  }
});

// Test 7: Compare references
console.log('\n7. Compare References:');
console.log('------------------------');

const compareCases = [
  ['John 3:16', 'John 3:17'],
  ['Genesis 1:1', 'Exodus 1:1'],
  ['Romans 8:1', 'Romans 8:1'],
];

compareCases.forEach(([ref1, ref2]) => {
  try {
    const result = compareReferences(ref1, ref2);
    const relation = result < 0 ? '<' : result > 0 ? '>' : '=';
    console.log(`"${ref1}" ${relation} "${ref2}"`);
  } catch (error) {
    console.log(`❌ Error comparing "${ref1}" and "${ref2}": ${error.message}`);
  }
});

// Test 8: Check if reference is a range
console.log('\n8. Check Range References:');
console.log('---------------------------');

const rangeCheckCases = [
  'John 3:16',
  'John 3:16-18',
  'Romans 8',
];

rangeCheckCases.forEach(ref => {
  const isRange = isRangeReference(ref);
  console.log(`"${ref}" -> ${isRange ? 'Range' : 'Single'}`);
});

// Test 9: Error handling
console.log('\n9. Error Handling Tests:');
console.log('-------------------------');

const errorCases = [
  'InvalidBook 1:1',
  'John 999:1',  // Invalid chapter
  'John 3:0',    // Invalid verse
  '',            // Empty string
];

errorCases.forEach(ref => {
  try {
    parseReference(ref);
    console.log(`❌ "${ref}" should have thrown an error`);
  } catch (error) {
    console.log(`✅ "${ref}" -> Error: ${error.message}`);
  }
});

console.log('\n' + '='.repeat(60));
console.log('Tests Complete!');
console.log('='.repeat(60));
