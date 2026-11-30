import type { Growth, StageSpot } from './growth';

/* The maize plant through the season (src/inspect/growth.ts): Dean's picture of maize growing (2026-11-30) cut into
   six stages, one per check day: a young seedling, knee-high, tasselling, silking, the cobs filling and dry at
   harvest. A seedling has no tassel or cob to check yet. */

export type MaizeStage = 'seedling' | 'knee' | 'tassel' | 'silk' | 'fill' | 'dry';
export const MAIZE_STAGES: MaizeStage[] = ['seedling', 'knee', 'tassel', 'silk', 'fill', 'dry'];

const SPOTS: Record<MaizeStage, Record<string, StageSpot>> = {
  seedling: {
    whorl: { x: 252, y: 128, label: 'Whorl', normal: 'The rolled young leaves in the middle are clean and whole: the growing point is down inside.' },
    upper: { x: 220, y: 120, normal: 'Bright, even green. A purple tinge on a seedling means cold soil or too little phosphorus.' },
    under: { x: 278, y: 132 },
    lower: { x: 232, y: 162, normal: 'The first leaves green to the tip; nothing cut off at the soil.' },
    stem: { x: 250, y: 192, normal: 'Firm and green right down to the soil, not cut or chewed at the base.' },
    base: { x: 252, y: 234, normal: 'A tuft of pale roots spreading out under the seedling.' },
  },
  knee: {
    whorl: { x: 248, y: 92, label: 'Whorl', normal: 'The rolled leaves in the middle are clean: no holes, no sawdust-like droppings.' },
    upper: { x: 214, y: 80 },
    under: { x: 284, y: 126 },
    lower: { x: 224, y: 142 },
    stem: { x: 250, y: 186 },
    base: { x: 254, y: 234 },
  },
  tassel: {
    tassel: { x: 249, y: 40, normal: 'Just out of the whorl, its branches opening; pollen starts in a day or two.' },
    whorl: { x: 252, y: 68 },
    upper: { x: 218, y: 72 },
    cob: { x: 241, y: 100, label: 'Ear shoots', normal: 'Small ear shoots in the leaf joints, green and firm, the silks not out yet.' },
    under: { x: 276, y: 122 },
    lower: { x: 230, y: 158 },
    stem: { x: 250, y: 186 },
    base: { x: 256, y: 234 },
  },
  silk: {
    tassel: { x: 249, y: 30, normal: 'Open and shedding yellow pollen in the morning.' },
    whorl: { x: 253, y: 60 },
    upper: { x: 222, y: 55 },
    cob: { x: 238, y: 90, normal: 'A young cob in its green husk, firm when you squeeze it.' },
    silk: { x: 257, y: 116 },
    under: { x: 226, y: 124 },
    lower: { x: 222, y: 158 },
    stem: { x: 250, y: 178 },
    brace: { x: 250, y: 206 },
    base: { x: 262, y: 234 },
  },
  fill: {
    tassel: { x: 249, y: 30, normal: 'Done shedding pollen, the branches starting to brown.' },
    whorl: { x: 253, y: 60 },
    upper: { x: 222, y: 55 },
    cob: { x: 238, y: 88 },
    silk: { x: 257, y: 113, normal: 'Brown and drying: the grains are pollinated. Fresh green silk now would mean they were not.' },
    under: { x: 226, y: 124 },
    lower: { x: 222, y: 158 },
    stem: { x: 250, y: 178 },
    brace: { x: 250, y: 206 },
    base: { x: 262, y: 234 },
  },
  dry: {
    tassel: { x: 249, y: 35, normal: 'Dry and brown: its work is done.' },
    whorl: { x: 255, y: 62, normal: 'The top leaves dry with the rest; no rot where they join the stem.' },
    upper: { x: 218, y: 68, normal: 'Straw-brown from the bottom up: at the end of the season that is right, the plant is drying for harvest.' },
    cob: { x: 243, y: 92, normal: 'Husks dry and papery, the grains hard with a dent: ready to harvest.' },
    silk: { x: 260, y: 118, normal: 'Dry and dark brown.' },
    under: { x: 228, y: 122 },
    lower: { x: 225, y: 160, normal: 'Dry and brown first, as they are the oldest.' },
    stem: { x: 250, y: 178, normal: 'Firm when you squeeze it low down; a soft, hollow stem falls over before harvest.' },
    brace: { x: 250, y: 206 },
    base: { x: 262, y: 234 },
  },
};

export const MAIZE: Growth = {
  art: 'maize',
  stages: MAIZE_STAGES,
  pic: {
    seedling: { label: 'Seedling', w: 152, h: 244, footX: 81, footY: 169, above: 110 },
    knee: { label: 'Knee-high', w: 180, h: 347, footX: 90, footY: 274, above: 160 },
    tassel: { label: 'Tasselling', w: 180, h: 542, footX: 97, footY: 460, above: 190 },
    silk: { label: 'Silking', w: 200, h: 627, footX: 99, footY: 546, above: 200 },
    fill: { label: 'Cobs filling', w: 203, h: 670, footX: 99, footY: 546, above: 200 },
    dry: { label: 'Dry, ready to harvest', w: 179, h: 610, footX: 90, footY: 503, above: 196 },
  },
  spots: SPOTS,
  full: 'fill',
  relabel: (label, ids) => (label === 'Top & cob' && !ids.has('cob') ? 'The top' : label),
};
