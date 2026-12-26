# Working in this repo

## Dean's designs go in one to one

When a design comes from Figma (or any picture Dean sends), the game shows that design. Do not redraw, simplify,
recolour or "improve" it.

- **Use the real art.** Export the layer from Figma as SVG (or PNG for painted art) and use that file. Never recreate it
  in CSS, JSX or hand-written SVG. `scripts/figma-art.py` cuts the pieces in `src/art/lima` out of the exports in
  `design-refs/lima-kit`; never edit `src/art/lima` by hand.
- **Ask before any change.** If a design clashes with a rule, a test or readability, build it as designed, tell Dean, and
  let him choose. Change the test, not the design.
- **Compare before merging.** Put the finished screen beside the Figma frame and show Dean both.
  `tests/figma-art.spec.ts` compares the kit's pieces with Figma's own renders and must pass.
- **Which file is the source.** "Lima UX Modal" (`tFhiqqXalAtzvEwXEEW4zJ`) for pop-ups, signposts, buttons and slots.
  "29 Oct Farm Management App" (`dvRxEJtTy8rGBPIVmCLb4E`) for what that kit doesn't have, such as the plain frame with no
  slots. `OnQeh4j4jwiwOHUmmb53y8` is a copy made from the game, not a source.

See `docs/lima-modal.md` for where each piece is used.
