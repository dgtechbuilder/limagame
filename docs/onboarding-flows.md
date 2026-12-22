# Two ways into the game

**Demo code.** The first screen has "Have a code?". `DEANERY` (capitals, spaces and dashes do not matter) opens a fully
built farm: every area, six growing farms, animals, fish, power, a greenhouse and money to spend. Codes live in
`src/build/codes.ts`, the demo farm in `src/build/demo.ts`. The codes ship in the web app, so they are a door for
showcases, not a secret.

**No code.** After the harvest review the player walks in on a partly built farm (`BEFORE_RAID` in
`src/build/areas.ts`). Locusts eat the crops and trees, the fires after them burn the rest (`src/world/raid.ts`, about 20
seconds, with a Skip button; "reduce motion" goes straight to the end). The player then builds nine areas again, in any
order, by walking to a site and paying. The market stall is free, so nobody is left without a place to sell.

`GameState.areas` lists what stands. Missing means everything does: older saves, the demo and the play-tests' jumps.
Prices are in `AREAS`; they are first guesses to tune in play.

In the play-tests, `__lima.raidClock(scale)` speeds the raid up. Analytics events: `code_entered`, `demo_opened`,
`raid_shown`, `raid_skipped`, `area_built`.
