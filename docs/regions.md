# Where you farm: country and region

The country picked when the farmer is made (the country step, or Settings › My farmer) sets the currency
(`src/money.ts`) and what grows and lives on the farm (`src/region/model.ts`).

Each country falls in one of five regions, and can then swap in its own names and breeds:

| Region | Countries | Starter crops | Farm 2 greens | Cows · hens · fish | Edge trees |
| --- | --- | --- | --- | --- | --- |
| East Africa | KE, UG, TZ, RW, somewhere else | maize, beans, spinach, cabbage, yam | sukuma wiki | Friesian (Ankole in UG, Inyambo in RW, Shorthorn Zebu in TZ) · Improved Kienyeji (Kuroiler UG, Sasso TZ) · Nile tilapia | umbrella thorns |
| Horn and Nile | ET, ER, DJ, SO, SD, SS | maize, beans, cabbage, spinach | gomen (kale elsewhere) | Boran (Barka ER, Butana SD, Nilotic long-horn SS) · Horro · Nile tilapia | umbrella thorns |
| West Africa | NG, GH | yam, maize, cowpeas, spinach, cabbage | efo tete (NG), aleefu (GH) | White Fulani (Sanga GH) · village / Noiler (NG) · Nile tilapia, African catfish (NG) | oil palms |
| Southern Africa | ZA, ZM, MW | maize, beans, cabbage, spinach | rape greens, morogo (ZA) | Angoni (Nguni ZA, Malawi Zebu MW) · Black Australorp (Koekoek ZA) · three-spotted tilapia (Mozambique tilapia ZA, chambo MW) | umbrella thorns |
| North America | US | maize, beans, spinach, cabbage | collard greens | Holstein · Rhode Island Red · channel catfish | conifers |

The region also names the restaurant's maize dish (ugali, posho, nshima, pap, banku, tuwo masara, grits…) and offers
its own 12 native trees for the mini forest's planting holes (`saplingsHere()` in `src/forest/model.ts`; every tree,
from every region, is in `SAPLINGS`). African trees use the same published farm-tree carbon figures as before; North
American ones use Udawatta and Jose 2012 (temperate agroforestry).

What changes: names, the starter crop list and order, the 3D cows' coat and horns and the hens' feathers, the trees on
the map edge and the trees offered for planting. What does not: every number in the game (yields, prices, health,
carbon), so a save carries over when the country changes. Trees already planted stay in their holes. The farm's 3D
animals and edge trees take the new country the next time the farm loads.

To add a country: give it a row in `COUNTRY_PLACE` (its region and any of its own names or breeds). To add a tree:
add it to `SAPLINGS` with a source, and to a region's 12. Tests: `tests/region.spec.ts`.
