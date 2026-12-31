import { writeFileSync } from 'node:fs';
import { i18nKeys, reviewSheet } from '../tests/i18n-keys';
import { SW } from '../src/i18n/sw';

/* Writes docs/kiswahili-review.csv: every line of the Kiswahili version, where it is shown, the English, the
   Kiswahili, and an empty column for a native speaker's corrections. Run after changing src/i18n/sw.ts:
   npx tsx scripts/kiswahili-sheet.ts */

const keys = i18nKeys();
writeFileSync('docs/kiswahili-review.csv', reviewSheet(keys, SW));
console.log(`docs/kiswahili-review.csv: ${keys.length} lines`);
