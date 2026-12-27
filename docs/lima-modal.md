# Lima UX modal kit

Dean's Figma file **Lima UX Modal** (fileKey `tFhiqqXalAtzvEwXEEW4zJ`, 11 Dec 2026) is the game's one pop-up look. It is
a set of vectors: the modal frame, the title plank (with and without leaf sprigs), the slot tray and slots, and the
gold, green and wood buttons with their pressed states. This page is the plan for placing it across the game and a
record of where each piece lives.

## The pieces: Dean's exact art

Since 26 Dec 2026 nothing in the kit is drawn in code. `scripts/figma-art.py` cuts each piece out of the Figma exports in
`design-refs/lima-kit` and writes it to `src/art/lima`; `tests/figma-art.spec.ts` compares them, in the game's own CSS,
with Figma's renders. To take in a changed design: export the section again (SVG and PNG at 1x), run the script and the test.

| Figma piece | File in `src/art/lima` | Used by |
|---|---|---|
| Plain frame, no slots ("Farm Management App", node 19:223) | `frame.webp` | `<LimaFrame>` (`.lima-frame`), `.fs-panel`, `.ui-sheet` and the pop-up cards |
| Title plank with leaves | `signpost.svg` | `<LimaFrame>`, `<PlankArt>`, `.lima-plank`, `.lima-sign`, `.set-title-bar` |
| Title plank, bare | `plank.svg` | `.lima-plank.is-bare`, the farm checks' title |
| Gold button, and pressed | `btn-gold*.svg` | `.gold-btn`, `.pp-price`, the other main-action classes |
| Green button, and pressed | `btn-green*.svg` | `.green-btn`, `.ex-finish.is-ready`, a chosen `.pp-btn` |
| Wood button, and pressed | `btn-wood*.svg` | `.pp-btn`, `.wood-btn`, the farm checks' buttons |
| Slot, selected slot | `slot*.svg` | `.lima-slot`, the Shop and Steps tab icons |
| Slot tray | `tray.webp`, `tray-column.webp` (stood on end) | `.lima-tray`, the Shop and Steps tab column |

**Weight.** The pieces with wood grain and soft shadows are saved as WebP pictures at 2x (`HEAVY` in the script). As vectors,
the frame took 27 ms to draw each time, and a slow phone stuttered; as a picture it takes under 1 ms.

**Sizes.** Buttons and planks scale by height and only their middle gets longer. The frame keeps its corners and
stretches between them. Labels are white, as in the Figma.

**Not in the Figma, so still ours:** disabled buttons (the same art, faded), the HUD's thin rail (`--frame-thin`), and the
form fields, tabs and cards inside pop-ups.

**Not used yet:** the Lima modal with its tray of 8 slots. The pop-ups have no content for the slots, so they use the plain frame.

## The plan, by the six looks the game had (ui-styles audit, 30 Nov)

1. **Framed pop-ups (26 pages)**, Shop, Steps, Storage, Sale, Harvest timing, Rewards, Training, Main menu, the starter
   plant: the raster `modal-shop/wide/tall.webp` frames are replaced by `<LimaFrame>`, laid out like the old pictures
   so every pop-up's content still fits. The dark slate tab rail of Shop and Steps becomes a wooden tray of slots.
2. **Full-screen pages (94 pages)**, Climate, Settings, Animals, Partners, Wallet …: the sheet gets the parchment and
   the kit's rail (`--sheet`, `--frame`), and the small dark title pill becomes the plank with sprigs, centred on the
   top rail. The chosen tab gets the kit's green selected edge.
3. **Plain pop-ups** (harvest estimate, tractor business welcome …) and the first session's panels: the same
   parchment and rail through `--sheet` / `--frame` / `--frame-thin`.
4. **Farm checks**: the title pill is a plank, the check list's sections are small parchment cards in the rail, the
   dark buttons are wood, "Finish" turns green when ready, the main action is gold.
5. **Painted world** and 6. **3D farm HUD**: HUD cards share `--frame-thin` and `--sheet`, and the boards' title
   planks are the vector plank.

## The signpost on every titled pop-up (16 Dec 2026)

Dean asked that every pop-up with a title carries the Figma's wooden signpost with leaves. The framed pop-ups and
full-screen pages already had it; the smaller pop-ups now get it by adding `.lima-sign` to their title element
(`src/styles.css`, end of the Lima block): the plank with a sprig each side, centred at the top of the card. Used on the
tractor-business pop-ups, Money at risk / Harvest estimate, the story's cheer pop-up, mini-games and pickers, tractor
school, the mini farm brief and result, the tractor's question cards, the six-farm planting cards, row strategies,
info cards and Farm basics lessons, Buy animals, Before you sell, the market stall / restaurant brief and summary, and
the success dialogs. New pop-ups: give the title `className="lima-sign"`.

**Where it hangs.** On cards that don't scroll (six-farm planting cards, the mini farm, the market stall brief) the sign
hangs on the top edge as in the Figma. Scrolling cards and the mini-game cards (which open over full pages that already
have a sign on top) keep it inside the top, kicker under it.

**Left without it on purpose.** Partner offer and partner-with-us sheets (the brand's logo and name are the header),
the farm checks (a game-scene label beside the crop tabs, not a pop-up), HUD title bars (farm name, "Two farms"),
corner prompts (Check farm?, Money saved, consent) and the full-screen 3D views (atlas subject, tractor field).

## Next

- Item tiles that show a picture (shop items, storehouse) could sit in `.lima-slot` wells.
- The Shop and Farming Steps tabs could move into the Lima modal's own slot tray.
- The old `modal-*.webp` and `title-plank.png` stay in `public/assets` for one release, then can be deleted.
