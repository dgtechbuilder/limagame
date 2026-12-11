# Farm atlas

A small 3D learning tool for one thing at a time, extracted from Dean's Seed Atlas
(github.com/dgtechbuilder/lima-seed-fork) and applied across the game: **Seeds, Hand tools, Machines, Water & power
and Animals**. Open it from the Main menu (Farm atlas), from a Farm words section ("See them in 3D"), or from a word's
card ("See it in 3D"). Address: `#/atlas/<shelf>/<subject>`.

Each subject: turn the model, tap its numbered parts; **About** (facts and cards), **Lesson**, and a **Quiz** with
written questions and "Find it on the model" (the numbers are hidden; tap the part it names).

## Where things are

| | |
| --- | --- |
| `src/atlas/types.ts` | the content model: Shelf → Subject → View → Marker, cards, lesson, quiz |
| `src/atlas/viewer.ts` | the 3D stage (WebGL): studio light, stand, markers welded to the surface, draws only while moving |
| `src/atlas/Atlas.tsx` | the page: shelves, subject screen, Parts / About / Lesson / Quiz |
| `src/atlas/seeds/` | the Seed Atlas's eight crop files, unchanged, and `index.ts` that turns them into subjects |
| `public/atlas/seeds/` | the Seed Atlas's web GLBs (Draco, WebP textures), view thumbnails and 1× pictures (~15 MB) |
| `public/atlas/draco/` | three.js's Draco decoder, for the seed GLBs |
| `src/atlas/kit.ts` | shapes for the models built in code (metres, front = +z, standing on y = 0) |
| `src/atlas/tools.ts`, `machines.ts`, `water.ts`, `animals.ts` | the built shelves |
| `src/atlas/links.ts` | which Farm word opens which subject (no 3D code, so Farm words can import it) |

## Adding a subject

Add a `Subject` to a shelf file. A view's `model` is either `{ glb: url }` (a file in `public/atlas`, placed the Seed
Atlas way: centred, lifted 7.5% off the stand) or `{ build: () => Object3D }`. Write each marker's `at` in the model's
own space, on the side the camera sees at rest; the stage sticks it to the nearest skin. Link Farm words in
`links.ts`. `tests/atlas.spec.ts` checks every subject is whole.
