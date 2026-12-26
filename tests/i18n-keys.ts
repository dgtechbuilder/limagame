import { readFileSync } from 'node:fs';
import { CALLS, FARM_UPDATE, PART_LABELS, SHAMBAS, STORY, stakeLine } from '../src/first/data';
import { COUNTRIES } from '../src/money';
import { REGIONS } from '../src/region/model';
import { LEVELS } from '../src/progress/model';
import { BASICS, TERMS } from '../src/learn/glossary';

/* Every English line the Kiswahili version translates (src/i18n/sw.ts), with where it is shown. Used by
   tests/kiswahili.spec.ts (each has a translation, and the review sheet is up to date) and by
   scripts/kiswahili-sheet.ts (which writes docs/kiswahili-review.csv for a native speaker to check). */

export type Key = { where: string; en: string };

/** The files that run their text through tr()/tf() (src/i18n/lang.ts), or through say() which does the same. */
const FILES = [
  'src/App.tsx',
  'src/first/Create.tsx',
  'src/first/FirstSession.tsx',
  'src/first/Story.tsx',
  'src/first/Review.tsx',
  'src/first/Update.tsx',
  'src/first/Village.tsx',
  'src/first/art.tsx',
  'src/first/data.ts',
  'src/learn/Basics.tsx',
  'src/screens/MainMenu.tsx',
  'src/screens/Settings.tsx',
];

/** Where each file's text is shown, for the review sheet. */
const PLACE: Record<string, string> = {
  'src/App.tsx': 'Loading screens',
  'src/first/Create.tsx': 'Create your farmer',
  'src/first/FirstSession.tsx': 'First session',
  'src/first/Story.tsx': 'The story so far',
  'src/first/Review.tsx': 'Crop check',
  'src/first/Update.tsx': 'How your farm is doing',
  'src/first/Village.tsx': 'Farm map',
  'src/first/art.tsx': 'Crop check',
  'src/first/data.ts': 'Crop check',
  'src/learn/Basics.tsx': 'New to farming? box',
  'src/screens/MainMenu.tsx': 'Main menu',
  'src/screens/Settings.tsx': 'Settings',
};

/** A JS string literal starting at i: its value and where it ends. Template literals with ${} are not text keys. */
function literal(src: string, i: number): { value: string; end: number } | null {
  const q = src[i];
  let out = '';
  let j = i + 1;
  for (; j < src.length && src[j] !== q; j++) {
    if (src[j] === '\\') {
      const c = src[++j];
      out += c === 'n' ? '\n' : c;
    } else if (q === '`' && src[j] === '$' && src[j + 1] === '{') return null;
    else out += src[j];
  }
  return { value: out, end: j };
}

/** The string literals in the first argument of each call to one of `names`, skipping ones compared with === / !==. */
function callLiterals(src: string, names: string[]): string[] {
  const out: string[] = [];
  const re = new RegExp(`(?<![\\w.])(${names.join('|')})\\(`, 'g');
  for (let m = re.exec(src); m; m = re.exec(src)) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < src.length && depth > 0; i++) {
      const c = src[i];
      if (c === "'" || c === '"' || c === '`') {
        const lit = literal(src, i);
        const end = lit ? lit.end : src.indexOf('`', src.indexOf('}', i));
        if (lit) {
          const before = src.slice(Math.max(0, i - 5), i).trim();
          const after = src.slice(end + 1, end + 6).trim();
          if (!/[=!]==$/.test(before) && !/^[=!]==/.test(after)) out.push(lit.value);
        }
        i = end;
      } else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === ',' && depth === 1 && m[1] === 'tf') break;
    }
  }
  return out;
}

/** Literal object fields (`label: '…'`) in a file, for lists that are translated where they are shown. */
function fieldLiterals(src: string, fields: string[]): string[] {
  const out: string[] = [];
  const re = new RegExp(`\\b(?:${fields.join('|')}):\\s*(['"])`, 'g');
  for (let m = re.exec(src); m; m = re.exec(src)) {
    const lit = literal(src, m.index + m[0].length - 1);
    if (lit) out.push(lit.value);
  }
  return out;
}

/** Every string in a data tree, but ids, icons and other values that are never shown. */
const HIDDEN = new Set(['id', 'icon', 'crop', 'condition', 'correct', 'hints', 'retry', 'part', 'photos', 'kind', 'stake', 'term']);
function texts(v: unknown, out: string[] = [], all = false): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach(x => texts(x, out));
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(Object.getOwnPropertyDescriptors(v))) {
      if ((!all && HIDDEN.has(k)) || 'get' in x) continue; // getters (the leafy green's name) are worked out where they live
      texts(x.value, out, k === 'captions'); // a caption per part: every one is shown
    }
  return out;
}

export function i18nKeys(): Key[] {
  const seen = new Map<string, Key>();
  const add = (where: string, en: string) => {
    if (!en.trim() || /^[\s\p{P}\p{S}\d]*$/u.test(en) || seen.has(en)) return;
    seen.set(en, { where, en });
  };

  for (const f of FILES) {
    const src = readFileSync(f, 'utf8');
    const where = PLACE[f];
    for (const s of callLiterals(src, ['tr', 'tf'])) add(where, s);
    // lines read through say(): Story, Review and the first session call it t()
    if (/const t = \(line: string\) => say\(line, name\)/.test(src)) for (const s of callLiterals(src, ['t'])) add(where, s);
  }
  for (const s of fieldLiterals(readFileSync('src/screens/MainMenu.tsx', 'utf8'), ['label', 'note'])) add('Main menu', s);
  for (const s of ['Special events', 'My Progress', 'Book a farmer course']) add('Main menu', s); // the plain forms of the counted ones
  for (const s of fieldLiterals(readFileSync('src/first/Story.tsx', 'utf8'), ['name', 'bed'])) add('The story so far', s);
  for (const s of ['Every 2 days', 'Feel the soil', 'Store, sell later']) add('The story so far', s);

  STORY.forEach(p => texts(p).forEach(s => add(`The story so far: ${p.title}`, s)));
  Object.values(SHAMBAS).forEach(sh => texts(sh).forEach(s => add(`Crop check: ${sh.title}`, s)));
  texts(FARM_UPDATE).forEach(s => add('How your farm is doing', s));
  CALLS.forEach(c => add('Crop check: the answers', c.label));
  Object.values(PART_LABELS).forEach(s => add('Crop check: the parts', s));
  stakeLine(1); // (its line is a tr() literal in data.ts)

  for (const c of COUNTRIES) {
    add('Create your farmer: countries', c.name);
    add('Create your farmer: money', c.currency.name);
  }
  Object.values(REGIONS).forEach(r => add('Create your farmer: region', r.regionName));
  LEVELS.forEach(l => add('Main menu: levels', l.name));
  const first = BASICS[0];
  add('New to farming? box', first.title);
  for (const c of first.cards) {
    add('New to farming? box', TERMS[c.term].name);
    add('New to farming? box', c.short ?? c.line);
  }
  return [...seen.values()];
}

/** The review sheet: one row per line, in the order the player meets them. */
export function reviewSheet(keys: Key[], sw: Record<string, string>): string {
  const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = keys.map(k => [k.where, k.en, sw[k.en] ?? '', ''].map(cell).join(','));
  return ['"Where","English","Kiswahili","Correction (leave empty if right)"', ...rows].join('\n') + '\n';
}
