# Icons: one pack, placed the same way everywhere

Every icon in TemoLima comes from one pack, **Twemoji** (graphics by Twitter, Inc and other contributors, CC-BY 4.0;
credited in Settings → Help & data). It is flat, soft and has no outlines, like the storybook art
(`src/art/storybook.tsx`), and it looks the same on Android, iPhone and a laptop, where each phone's own emoji differ.

## Two ways in, the same pictures

- **Emoji in text** (tab icons, card icons, data strings like `icon: '🌽'`): drawn by the icon font
  `src/fonts/twemoji.css` ("TemoLima Icons", the COLR build `twemoji-colr-font` 15.0.3, OFL 1.1). It sits in `--font`
  after Poppins, so any emoji anywhere uses it. Its `unicode-range` leaves out plain arrows, boxes and keycap digits,
  which stay in the text font. Canvas text uses `ICON_FONT` (`src/world/models.ts`).
- **Pictures in an `<img>` slot** (HUD buttons, shop and step tabs, task cards, money and points pills):
  SVGs in `public/assets/icons`, written by `node scripts/twemoji-icons.mjs` from `@iconify-json/twemoji`. Use
  `icon('name')` from `src/assets.ts`, or `<PackIcon src={icon('name')} size={…} />` (`src/components/Icons.tsx`).
  To add one, put it in the script's `ICONS` list and run the script.

## The sun

The sun is Dean's own flat yellow sun, not Twemoji's: `scripts/sun-icon.py` draws it as vectors, writes
`public/assets/icons/sun.svg` (`icon('sun')`) and puts the same drawing into `src/fonts/twemoji.woff2` as the glyph
for ☀ / ☀️, so a sun in text, on the canvas and in a picture is the same one. Drawn scenes place it with
`<SunArt x y r />` (`src/components/Icons.tsx`), and the round badge on pop-ups (`.success-rays`) shows it behind the
disc. Don't draw a sun as a plain circle.

## Rules

- No new hand-drawn icons, PNG icons or other emoji sets. Control marks on buttons (settings cog, menu lines, mail,
  back/close arrows, ticks) stay flat one-colour glyphs, the same colour within a group.
- An icon sits in a fixed square box, centred, at full opacity (dim it only for a locked state). Twemoji fills its box
  edge to edge, so don't pad the art itself: size the box.
- Pictures on the farm's round HUD buttons sit on the cream disc; the white control glyphs keep the orange disc.
- Product pictures (fertilizer piles, tools, tanks, the farming-step scenes, photos) are illustrations, not icons, and
  stay as they are.
- The tap-here hint (the breathing gold ring in every examination, `Hint` in `src/livestock/ExamScene.tsx`) points
  with the pack's 👆 (`icon('point-up')`), always upright, tapping up at the ring from below. No drawn hands.
- A sidebar's open tab gets the gold edge from CSS (`.side-ico.is-on`), never a frame baked into the image.
