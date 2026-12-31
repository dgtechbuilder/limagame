import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { i18nKeys, reviewSheet } from './i18n-keys';
import { SW } from '../src/i18n/sw';
import { setLang, tf, tr } from '../src/i18n/lang';
import { initialState, reducer } from '../src/state';

/* The Kiswahili version (src/i18n): every line it covers has a translation that keeps the parts the game fills in,
   no translation is left over from a line that is gone, the review sheet for the native speaker is up to date, and
   the language switch is kept with the game's settings. */

const parts = (s: string) => (s.match(/\{[\w:]+\}/g) ?? []).sort();

test('every covered line has Kiswahili, with the same {…} parts', () => {
  const keys = i18nKeys();
  expect(keys.length).toBeGreaterThan(300);
  const missing = keys.filter(k => !SW[k.en]).map(k => k.en);
  expect(missing).toEqual([]);
  const broken = keys.filter(k => JSON.stringify(parts(k.en)) !== JSON.stringify(parts(SW[k.en]))).map(k => k.en);
  expect(broken).toEqual([]);
  const used = new Set(keys.map(k => k.en));
  expect(Object.keys(SW).filter(en => !used.has(en))).toEqual([]);
});

test('the review sheet lists every line', () => {
  const sheet = readFileSync('docs/kiswahili-review.csv', 'utf8');
  expect(sheet, 'run: npx tsx scripts/kiswahili-sheet.ts').toBe(reviewSheet(i18nKeys(), SW));
});

test('English stays English; Kiswahili falls back to English where a line is not done yet', () => {
  setLang('en');
  expect(tr('Main menu')).toBe('Main menu');
  setLang('sw');
  expect(tr('Main menu')).toBe('Menyu kuu');
  expect(tf('Level {n}', { n: 3 })).toBe('Kiwango 3');
  expect(tr('A line nobody translated')).toBe('A line nobody translated');
  setLang(undefined);
  expect(tr('Main menu')).toBe('Main menu');
});

test('the language is kept in the settings', () => {
  const s = reducer(initialState, { type: 'settings', patch: { lang: 'sw' } });
  expect(s.settings.lang).toBe('sw');
});
