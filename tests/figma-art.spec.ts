import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/* The game's frames, signposts, buttons and slots are Dean's Figma art, one to one. Each piece is put on a page with the
   game's own CSS at its Figma size, photographed, and compared with Figma's render of the same layer
   (design-refs/lima-kit/*.png). If this fails, someone changed the look: take the new art from Figma with
   scripts/figma-art.py, never redraw it. */

type Box = [x: number, y: number, w: number, h: number];
interface Piece {
  name: string;
  html: string;
  /** Figma's render, and the piece in it */
  ref: string;
  box: Box;
  /** the sample words in the Figma, which the game replaces (same coordinates) */
  words?: Box;
  /** px of the edge left out, where the Figma's section colour shows round the corners */
  edge?: number;
}

const button = (name: string, cls: string, y: number, words: Box): Piece => ({ name, html: `<button class="${cls}"></button>`, ref: 'lima-buttons', box: [410, y, 200, 71], words });

const PIECES: Piece[] = [
  button('gold button', 'gold-btn', 148, [465, 165, 90, 32]),
  button('green button', 'green-btn', 277, [440, 294, 140, 32]),
  button('wood button', 'pp-btn', 406, [440, 423, 140, 32]),
  { name: 'signpost', html: '<span class="lima-plank" style="--leaf:48px"></span>', ref: 'lima-planks', box: [180, 152, 320, 66], words: [215, 164, 250, 40] },
  { name: 'slot', html: '<span class="lima-slot"></span>', ref: 'lima-slots', box: [150, 150, 72, 92] },
  { name: 'selected slot', html: '<span class="lima-slot is-on"></span>', ref: 'lima-slots', box: [260, 150, 72, 92] },
  // its signpost hangs over the top rail in the Figma, so the top 70 of the middle are left out
  { name: 'pop-up frame', html: '<span class="lima-frame" style="--s:1"></span>', ref: 'farm-app-modals', box: [1024, 204, 712, 456], words: [1160, 204, 440, 70] },
];

test('the kit in the game is the Figma art, pixel for pixel', async ({ page }) => {
  await page.goto('./?review=1');
  await page.waitForSelector('#root > *');
  for (const p of PIECES) {
    const [x, y, w, h] = p.box;
    await page.evaluate(
      ({ html, w, h }) => {
        document.getElementById('art-check')?.remove();
        const host = document.createElement('div');
        host.id = 'art-check';
        host.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#444;zoom:1';
        host.innerHTML = html;
        const el = host.firstElementChild as HTMLElement;
        el.style.cssText += `;position:absolute;left:60px;top:60px;width:${w}px;height:${h}px;box-sizing:border-box;margin:0;animation:none;transition:none`;
        document.body.append(host);
      },
      { html: p.html, w, h },
    );
    await page.setViewportSize({ width: 874, height: 600 });
    await page.mouse.move(0, 0);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(300);
    const shot = await page.screenshot({ clip: { x: 60, y: 60, width: w, height: h } });
    const off = await page.evaluate(
      async ({ shot, ref, box, words, edge }) => {
        const [x, y, w, h] = box;
        const read = async (b64: string, sx: number, sy: number) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const g = c.getContext('2d')!;
          g.drawImage(img, -sx, -sy);
          return g.getImageData(0, 0, w, h).data;
        };
        const a = await read(shot, 0, 0);
        const b = await read(ref, x, y);
        let seen = 0;
        let bad = 0;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            // the four corners are round: outside them the two backgrounds differ
            const cx = Math.min(i, w - 1 - i);
            const cy = Math.min(j, h - 1 - j);
            if (cx + cy < edge || cx < 1 || cy < 1) continue;
            if (words && i + x >= words[0] && i + x < words[0] + words[2] && j + y >= words[1] && j + y < words[1] + words[3]) continue;
            seen++;
            const k = (j * w + i) * 4;
            if (Math.max(Math.abs(a[k]! - b[k]!), Math.abs(a[k + 1]! - b[k + 1]!), Math.abs(a[k + 2]! - b[k + 2]!)) > 12) bad++;
          }
        return (bad / seen) * 100;
      },
      { shot: shot.toString('base64'), ref: readFileSync(`design-refs/lima-kit/${p.ref}.png`).toString('base64'), box: p.box, words: p.words, edge: p.edge ?? (p.name === 'pop-up frame' ? 40 : 14) },
    );
    console.log(`${p.name}: ${off.toFixed(2)}% of pixels differ from the Figma`);
    expect.soft(off, `${p.name}: % of pixels that differ from the Figma`).toBeLessThan(2);
  }
});
