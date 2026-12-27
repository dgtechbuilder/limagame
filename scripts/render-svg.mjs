/* Turns SVG files into WebP pictures, for scripts/figma-art.py: node scripts/render-svg.mjs <scale> <in.svg> <out.webp> …
   (LIMA_CHROMIUM: a Chromium already on the machine). */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [scale, ...files] = process.argv.slice(2);
const browser = await chromium.launch(process.env.LIMA_CHROMIUM ? { executablePath: process.env.LIMA_CHROMIUM } : {});
const page = await browser.newPage();
for (let i = 0; i < files.length; i += 2) {
  const webp = await page.evaluate(
    async ([svg, k]) => {
      const img = new Image();
      img.src = `data:image/svg+xml;base64,${svg}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth * k;
      c.height = img.naturalHeight * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/webp', 0.95).split(',')[1];
    },
    [readFileSync(files[i]).toString('base64'), Number(scale)],
  );
  writeFileSync(files[i + 1], Buffer.from(webp, 'base64'));
}
await browser.close();
