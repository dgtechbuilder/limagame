# Lima UX modal kit

Dean's Figma file **Lima UX Modal** (fileKey `tFhiqqXalAtzvEwXEEW4zJ`, 11 Dec 2026) is the game's one pop-up look. It is
a set of vectors: the modal frame, the title plank (with and without leaf sprigs), the slot tray and slots, and the
gold, green and wood buttons with their pressed states. This page is the plan for placing it across the game and a
record of where each piece lives.

## The pieces and where they are drawn

| Figma piece | In the game | Where |
|---|---|---|
| Modal frame: orange rail with lip, parchment, wooden slot tray | `<LimaFrame>` (one SVG, any size) | `src/components/Lima.tsx` |
| Title plank + sprigs (in a frame) | drawn inside `<LimaFrame>` | `src/components/Lima.tsx` |
| Title plank (any width, CSS) | `.lima-plank`, `.set-title-bar` | `src/styles.css` (Lima block at the end) |
| Title plank as a fixed picture | `<PlankArt w h>` | replaces `title-plank.png` |
| Leaf sprig | `src/art/lima-sprig.svg` (the Figma sprig, shadows simplified) | |
| Gold button (main action) | `.gold-btn` and the other main-action classes | `src/styles.css` |
| Green button (go ahead / ready) | `.green-btn`, `.ex-finish.is-ready`, a chosen `.pp-btn` | `src/styles.css` |
| Wood button (secondary) | `.pp-btn`, `.wood-btn`, the farm checks' dark buttons | `src/styles.css` |
| Pressed state | `:active`: the face drops 2px onto its lip, a shade darker | `src/styles.css` |
| Slot / selected slot | `.lima-slot` (`.is-on`: green ring), Shop & Steps tab icons | `src/styles.css` |
| Slot tray | `.lima-tray`, the Shop & Steps tab column | `src/styles.css` |

Colours, gradients and shadows are the Figma layers' own values (rail `#feac66 → #f79c5a`, lip `#bc6739`, parchment
`#eeceb2 → #f9e5cc`, plank `#c25426 → #9c3e17`, slot `#9c4a26 → #b0592f`, selected ring `#4f7f25` / `#a8c94e`).

**One change from the Figma:** the gold button's lower half is a lighter amber (`#e29c16`, not `#a36a08`), because the
game keeps dark text on gold (6.9 : 1, docs/ui-spacing-plan.md, checked by tests/ui-quality.spec.ts) and dark text on
the Figma's dark lower half would be hard to read.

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
- The old `modal-*.webp` and `title-plank.png` stay in `public/assets` for one release, then can be deleted.
