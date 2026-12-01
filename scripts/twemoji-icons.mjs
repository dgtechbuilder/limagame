/* Writes the Twemoji pictures the game shows as images (public/assets/icons/*.svg) from @iconify-json/twemoji, the
   same pack the icon font (src/fonts/twemoji.css) draws every emoji in, so a picture in an <img> and an emoji in
   the text match. Run after changing the list: node scripts/twemoji-icons.mjs
   Twemoji: graphics by Twitter, Inc and other contributors, CC-BY 4.0 (https://github.com/jdecked/twemoji). */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pack = JSON.parse(readFileSync(join(root, 'node_modules/@iconify-json/twemoji/icons.json'), 'utf8'));

/** file name → Twemoji name (the emoji in the comment) */
export const ICONS = {
  star: 'star', // ⭐
  coin: 'coin', // 🪙
  cash: 'dollar-banknote', // 💵
  drop: 'droplet', // 💧
  gift: 'wrapped-gift', // 🎁
  cart: 'shopping-cart', // 🛒
  info: 'information', // ℹ️
  sprout: 'seedling', // 🌱
  milk: 'glass-of-milk', // 🥛
  egg: 'egg', // 🥚
  idea: 'light-bulb', // 💡
  clock: 'alarm-clock', // ⏰
  handshake: 'handshake-medium-dark-skin-tone', // 🤝🏾
  rice: 'sheaf-of-rice', // 🌾
  corn: 'ear-of-corn', // 🌽
  ticket: 'admission-tickets', // 🎟️
  robot: 'robot', // 🤖
  hammer: 'hammer', // 🔨
  basket: 'basket', // 🧺
  globe: 'globe-showing-europe-africa', // 🌍
  pick: 'pick', // ⛏️
  bottle: 'lotion-bottle', // 🧴
  toolbox: 'toolbox', // 🧰
  'sweet-potato': 'roasted-sweet-potato', // 🍠 (cassava)
  carrot: 'carrot', // 🥕
  potato: 'potato', // 🥔
  broccoli: 'broccoli', // 🥦
  'leafy-green': 'leafy-green', // 🥬
  'money-bag': 'money-bag', // 💰
  'test-tube': 'test-tube', // 🧪
  clipboard: 'clipboard', // 📋
  chicken: 'chicken', // 🐔
  shield: 'shield', // 🛡️
  beans: 'beans', // 🫘
  herb: 'herb', // 🌿
  search: 'magnifying-glass-tilted-left', // 🔍
  hole: 'hole', // 🕳️
  goat: 'goat', // 🐐
  bird: 'bird', // 🐦
  tractor: 'tractor', // 🚜
  moon: 'crescent-moon', // 🌙
  hourglass: 'hourglass-not-done', // ⏳
  chart: 'bar-chart', // 📊
  'point-up': 'backhand-index-pointing-up', // 👆 (the tap-here hint)
};

const out = join(root, 'public/assets/icons');
mkdirSync(out, { recursive: true });
const size = pack.width ?? 36;
for (const [file, name] of Object.entries(ICONS)) {
  const icon = pack.icons[name] ?? pack.icons[pack.aliases?.[name]?.parent];
  if (!icon) throw new Error(`No Twemoji named ${name}`);
  const w = icon.width ?? size;
  const h = icon.height ?? size;
  writeFileSync(join(out, `${file}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${icon.body}</svg>\n`);
}
console.log(`Wrote ${Object.keys(ICONS).length} icons to public/assets/icons`);
