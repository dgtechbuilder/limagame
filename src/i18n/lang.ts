import { SW } from './sw';

/* The game's language. English is the source: every line is written in English in the code, and tr() swaps it for
   its Kiswahili line (src/i18n/sw.ts) when the player has picked Kiswahili. A line with no Kiswahili yet stays in
   English, so a part of the game not yet translated still reads. The language is set from Settings on every render
   (App.tsx), the same way as the country's money. */

export type Lang = 'en' | 'sw';
export const LANGS: { id: Lang; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'sw', name: 'Kiswahili' },
];

let current: Lang = 'en';

export function setLang(l: Lang | undefined) {
  current = l === 'sw' ? 'sw' : 'en';
  if (typeof document !== 'undefined') document.documentElement.lang = current;
}

export const lang = (): Lang => current;

/** The line in the player's language: its Kiswahili when Kiswahili is picked and the line has one, else the English. */
export const tr = (en: string): string => (current === 'sw' ? SW[en] ?? en : en);

/** tr() with {key} filled in from vars, after the line is swapped, so the Kiswahili can put each value where it reads
    best: tf('Look {n}', { n: 2 }). */
export const tf = (en: string, vars: Record<string, string | number>): string =>
  tr(en).replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));
