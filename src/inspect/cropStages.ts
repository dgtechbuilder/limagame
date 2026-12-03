import type { Growth } from './growth';

/* The beans, tomatoes, cabbage and spinach through the season (src/inspect/growth.ts), cut from Dean's pictures of
   each crop growing (2026-11-30). Where each part sits on the scene at each stage, and what healthy looks like when it
   changes with the stage. Bigger pictures may replace these: only the `pic` sizes and the spots move. */

export const BEANS: Growth = {
  art: 'beans',
  stages: ['seedling', 'young', 'flower', 'pods', 'full', 'dry'],
  pic: {
    seedling: { label: 'Seedling', w: 99, h: 81, footX: 52, footY: 81, above: 70 },
    young: { label: 'Young plant', w: 156, h: 234, footX: 77, footY: 234, above: 120 },
    flower: { label: 'Flowering', w: 234, h: 390, footX: 118, footY: 390, above: 165 },
    pods: { label: 'Pods setting', w: 294, h: 438, footX: 150, footY: 438, above: 180 },
    full: { label: 'Pods filling', w: 330, h: 480, footX: 166, footY: 480, above: 190 },
    dry: { label: 'Dry, ready to harvest', w: 228, h: 471, footX: 113, footY: 471, above: 188 },
  },
  spots: {
    seedling: {
      young: { x: 249, y: 148, label: 'First true leaf', normal: 'The first leaf of three opening at the tip, clean and flat.' },
      leaves: { x: 222, y: 163, label: 'Seed leaves', normal: 'The first pair of leaves even green, no holes or spots.' },
      under: { x: 276, y: 186 },
      stem: { x: 249, y: 204, normal: 'Green and firm at the soil, not thick or split: bean fly strikes now.' },
      base: { x: 250, y: 236, normal: 'White roots spreading; small pink nodules start to form in a week or two.' },
    },
    young: {
      young: { x: 249, y: 96 },
      leaves: { x: 277, y: 133 },
      under: { x: 222, y: 146 },
      stem: { x: 249, y: 196 },
      base: { x: 250, y: 236 },
    },
    flower: {
      young: { x: 256, y: 62 },
      flowers: { x: 249, y: 112 },
      leaves: { x: 214, y: 110 },
      under: { x: 286, y: 153 },
      stem: { x: 249, y: 194 },
      base: { x: 250, y: 236 },
    },
    pods: {
      young: { x: 247, y: 42 },
      pods: { x: 244, y: 120, normal: 'Thin green pods setting all up the stem, where the flowers were.' },
      leaves: { x: 201, y: 110 },
      under: { x: 281, y: 154 },
      stem: { x: 248, y: 194 },
      base: { x: 250, y: 236 },
    },
    full: {
      young: { x: 253, y: 30 },
      pods: { x: 240, y: 112 },
      leaves: { x: 198, y: 98 },
      under: { x: 303, y: 153 },
      stem: { x: 250, y: 194 },
      base: { x: 250, y: 236 },
    },
    dry: {
      young: { x: 252, y: 36, label: 'The top', normal: 'Dry with the rest: the plant has stopped growing.' },
      pods: { x: 246, y: 120, normal: 'Dry, pale and rattling when you shake them: ready to pull.' },
      leaves: { x: 285, y: 120, normal: 'Yellow and falling: at the end of the season the plant dries for harvest.' },
      under: { x: 224, y: 158 },
      stem: { x: 251, y: 194, normal: 'Dry and hard. Pull the plants on a dry morning, before the pods split.' },
      base: { x: 250, y: 236 },
    },
  },
  full: 'full',
};

export const TOMATO: Growth = {
  art: 'tomato',
  stages: ['seedling', 'young', 'bushy', 'flower', 'green', 'ripe'],
  pic: {
    seedling: { label: 'Seedling', w: 162, h: 180, footX: 68, footY: 180, above: 90 },
    young: { label: 'Young plant', w: 195, h: 222, footX: 102, footY: 222, above: 122 },
    bushy: { label: 'Growing bushy', w: 303, h: 339, footX: 172, footY: 339, above: 176 },
    flower: { label: 'Flowering', w: 306, h: 339, footX: 172, footY: 339, above: 186 },
    green: { label: 'Green fruit', w: 306, h: 339, footX: 174, footY: 339, above: 186 },
    ripe: { label: 'Ripe, ready to pick', w: 303, h: 339, footX: 172, footY: 339, above: 186 },
  },
  spots: {
    seedling: {
      tip: { x: 252, y: 122, normal: 'The first true leaves opening flat at the top, dark green.' },
      leaves: { x: 226, y: 135, normal: 'Even green, no spots; the seed leaves below may yellow and drop, which is fine.' },
      under: { x: 272, y: 163 },
      stem: { x: 250, y: 192, normal: 'Thick and upright, not long and thin from too little light.' },
      base: { x: 250, y: 236 },
    },
    young: {
      tip: { x: 255, y: 95 },
      leaves: { x: 210, y: 110 },
      stake: { x: 264, y: 150, normal: 'A stake in beside it now, before the roots spread; the first tie loose round the stem.' },
      under: { x: 290, y: 150 },
      stem: { x: 251, y: 188 },
      base: { x: 250, y: 236 },
    },
    bushy: {
      tip: { x: 236, y: 44 },
      leaves: { x: 176, y: 120 },
      under: { x: 299, y: 133 },
      stake: { x: 264, y: 150 },
      stem: { x: 249, y: 188 },
      base: { x: 250, y: 236 },
    },
    flower: {
      tip: { x: 235, y: 34 },
      flowers: { x: 238, y: 90 },
      leaves: { x: 168, y: 110 },
      under: { x: 308, y: 117 },
      stake: { x: 264, y: 152 },
      stem: { x: 250, y: 190 },
      base: { x: 250, y: 236 },
    },
    green: {
      tip: { x: 233, y: 34 },
      fruit: { x: 247, y: 132, normal: 'Smooth, firm green fruit swelling on every truss, no dark patch underneath.' },
      leaves: { x: 170, y: 110 },
      under: { x: 307, y: 127 },
      stake: { x: 264, y: 162 },
      stem: { x: 249, y: 192 },
      base: { x: 250, y: 236 },
    },
    ripe: {
      tip: { x: 233, y: 34 },
      fruit: { x: 246, y: 137, normal: 'Deep red and firm all over: pick them now, every two or three days.' },
      leaves: { x: 169, y: 110 },
      under: { x: 309, y: 127 },
      stake: { x: 264, y: 166 },
      stem: { x: 250, y: 194 },
      base: { x: 250, y: 236 },
    },
  },
  full: 'green',
};

export const CABBAGE: Growth = {
  art: 'cabbage',
  stages: ['seedling', 'leaves', 'young', 'cupping', 'heading', 'ready'],
  pic: {
    seedling: { label: 'Seedling', w: 159, h: 150, footX: 72, footY: 81, above: 62 },
    leaves: { label: 'First true leaves', w: 183, h: 228, footX: 84, footY: 144, above: 88 },
    young: { label: 'Young plant', w: 351, h: 360, footX: 160, footY: 258, above: 120 },
    cupping: { label: 'Head starting', w: 369, h: 507, footX: 201, footY: 318, above: 136 },
    heading: { label: 'Head filling', w: 444, h: 639, footX: 239, footY: 390, above: 150 },
    ready: { label: 'Firm, ready to cut', w: 492, h: 717, footX: 261, footY: 420, above: 158 },
  },
  spots: {
    seedling: {
      head: { x: 256, y: 181, label: 'Growing point', normal: 'A tiny bud between the seed leaves, green and whole: every leaf grows from here.' },
      wrapper: { x: 221, y: 168, label: 'Seed leaves', normal: 'Two round seed leaves, even green, no holes.' },
      under: { x: 289, y: 176 },
      stem: { x: 249, y: 207, normal: 'Firm right down to the soil: cutworms cut seedlings off here at night.' },
      base: { x: 251, y: 240, normal: 'A white taproot going straight down, with fine roots off it.' },
    },
    leaves: {
      head: { x: 259, y: 148, label: 'Young leaves', normal: 'The first true leaves opening out of the middle, clean and whole.' },
      wrapper: { x: 224, y: 177, label: 'Seed leaves', normal: 'Still green; they yellow and drop once the true leaves take over.' },
      under: { x: 287, y: 182 },
      stem: { x: 251, y: 205 },
      base: { x: 250, y: 240 },
    },
    young: {
      head: { x: 244, y: 122, label: 'Young leaves', normal: 'New leaves coming from the middle, clean and whole: no holes, no caterpillars.' },
      wrapper: { x: 205, y: 157, normal: 'Broad and blue-green, spreading wide to feed the head to come.' },
      under: { x: 302, y: 157 },
      stem: { x: 250, y: 200 },
      base: { x: 250, y: 238 },
    },
    cupping: {
      head: { x: 251, y: 150, label: 'Heart', normal: 'The middle leaves curling in round each other: the head is starting.' },
      wrapper: { x: 188, y: 123 },
      under: { x: 300, y: 128 },
      stem: { x: 250, y: 204 },
      base: { x: 252, y: 245 },
    },
    heading: {
      head: { x: 258, y: 127 },
      wrapper: { x: 186, y: 120 },
      under: { x: 308, y: 160 },
      stem: { x: 250, y: 202 },
      base: { x: 250, y: 245 },
    },
    ready: {
      head: { x: 251, y: 127, normal: 'Firm and heavy when you press it, the leaves tight and shiny: cut it now, before it splits.' },
      wrapper: { x: 184, y: 112 },
      under: { x: 317, y: 150 },
      stem: { x: 249, y: 202 },
      base: { x: 250, y: 248 },
    },
  },
  full: 'heading',
};

export const SPINACH: Growth = {
  art: 'spinach',
  stages: ['seedling', 'young', 'leafy', 'ready'],
  pic: {
    seedling: { label: 'Seedling', w: 210, h: 291, footX: 120, footY: 123, above: 84 },
    young: { label: 'Young plant', w: 396, h: 486, footX: 218, footY: 315, above: 130 },
    leafy: { label: 'Leafing out', w: 468, h: 630, footX: 280, footY: 462, above: 160 },
    ready: { label: 'Ready to pick', w: 447, h: 594, footX: 188, footY: 429, above: 162 },
  },
  spots: {
    seedling: {
      young: { x: 249, y: 140, label: 'First true leaves', normal: 'The first true leaves coming up between the seed leaves, clean and whole.' },
      leaves: { x: 199, y: 172, label: 'Seed leaves', normal: 'Two long, narrow seed leaves, even green.' },
      under: { x: 288, y: 167 },
      stalks: { x: 248, y: 196, label: 'Stem', normal: 'Firm and green at the soil, not thin, dark or falling over.' },
      base: { x: 251, y: 240 },
    },
    young: {
      young: { x: 254, y: 110 },
      leaves: { x: 188, y: 140 },
      under: { x: 301, y: 143 },
      stalks: { x: 247, y: 188 },
      base: { x: 250, y: 236 },
    },
    leafy: {
      young: { x: 254, y: 78 },
      leaves: { x: 207, y: 100 },
      under: { x: 288, y: 140 },
      stalks: { x: 249, y: 188 },
      base: { x: 250, y: 236 },
    },
    ready: {
      young: { x: 258, y: 84 },
      leaves: { x: 204, y: 158, normal: 'Big, dark and glossy: pick the outer leaves now, and the middle keeps growing.' },
      under: { x: 315, y: 120 },
      stalks: { x: 255, y: 188 },
      base: { x: 250, y: 238 },
    },
  },
  full: 'ready',
};

/* The yam: drawn for the game (no photo yet), a vine climbing its stake from a mound, the tuber growing in the soil
   under it. Its pictures are at 2.4 px a scene unit, so `above` is the picture's height over the soil line. */
export const YAM: Growth = {
  art: 'yam',
  stages: ['sprout', 'vine', 'leafy', 'tubers'],
  pic: {
    sprout: { label: 'Sprouting', w: 240, h: 293, footX: 120, footY: 211, above: 88 },
    vine: { label: 'Climbing the stake', w: 240, h: 418, footX: 120, footY: 322, above: 134 },
    leafy: { label: 'Full leaf', w: 240, h: 542, footX: 120, footY: 418, above: 174 },
    tubers: { label: 'Tubers ready', w: 240, h: 566, footX: 120, footY: 418, above: 174 },
  },
  spots: {
    sprout: {
      tip: { x: 258, y: 138, label: 'Shoot tip', normal: 'One strong shoot from the seed piece, its tip green and reaching up the stake.' },
      leaves: { x: 244, y: 184, label: 'First leaves', normal: 'Small heart-shaped leaves, even green, no spots.' },
      under: { x: 267, y: 168 },
      vine: { x: 259, y: 206, label: 'Shoot & stake', normal: 'The stake in beside the shoot, the shoot starting to twine round it.' },
      base: { x: 246, y: 228, label: 'Seed piece', normal: 'The planted piece of tuber firm, with fine white roots off it, not soft or rotten.' },
    },
    vine: {
      tip: { x: 259, y: 94 },
      leaves: { x: 236, y: 166 },
      under: { x: 268, y: 140 },
      vine: { x: 257, y: 192 },
      base: { x: 250, y: 222, label: 'New tuber', normal: 'A new tuber starting under the mound: smooth, firm and pale brown.' },
    },
    leafy: {
      tip: { x: 259, y: 52 },
      leaves: { x: 232, y: 150 },
      under: { x: 272, y: 118 },
      vine: { x: 257, y: 192 },
      base: { x: 250, y: 230, label: 'Tuber', normal: 'The tuber filling out under the mound: smooth skin, firm, no holes.' },
    },
    tubers: {
      tip: { x: 259, y: 52, label: 'Vine top', normal: 'Drying from the top down: the plant is putting everything into the tubers.' },
      leaves: { x: 234, y: 132, normal: 'Yellowing and dropping now: that is the sign the tubers are ready to dig.' },
      under: { x: 270, y: 106 },
      vine: { x: 257, y: 192 },
      base: { x: 250, y: 238, label: 'Tubers', normal: 'Long, heavy tubers with whole skin, no holes or soft patches: dig them with care.' },
    },
  },
  full: 'leafy',
};
