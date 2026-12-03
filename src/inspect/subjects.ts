import { PARTS } from '../livestock/exam';
import { COW_EARLY, HEN_EARLY } from './early';
import { BEANS_EARLY, CABBAGE_EARLY, FARM_EARLY, FISH_EARLY, KALE_EARLY, PLANT_EARLY, POWER_EARLY, SPINACH_EARLY, TOMATO_EARLY, TRACTOR_EARLY, WATER_EARLY, YAM_EARLY } from './earlyFarm';
import type { Part } from './types';
import { GROWTH, growthDef, type Stage } from './growth';
import type { SubjectDef, SubjectId } from './types';

/* Everything a full check covers: its parts (where the camera looks, what healthy looks like), the sections they are
   checked in, and its early signs. The animals' parts are in src/livestock/exam.ts PARTS. */

/** What every crop's bed shows round the plant: its roots, the soil, the weeds, the drip line and the next plant. */
const bed = (roots: string, next: string): Part[] => [
  { id: 'base', label: 'Roots', at: { x: 240, y: 244, z: 2.1 }, normal: roots },
  { id: 'soil', label: 'Soil', at: { x: 110, y: 244, z: 2.0 }, normal: 'Moist a finger deep, covered with mulch, not cracked.' },
  { id: 'weeds', label: 'Weeds round it', at: { x: 306, y: 214, z: 2.2 }, normal: 'Bare of weeds in a hand’s width round the stem.' },
  { id: 'drip', label: 'Drip line', at: { x: 196, y: 230, z: 2.4 }, normal: 'A wet patch round every emitter while the line runs.' },
  { id: 'rows', label: 'Next plants', at: { x: 400, y: 160, z: 1.7 }, normal: next },
];
const ROUND_IT = { label: 'Round it', parts: ['weeds', 'drip', 'rows'] };

/** What a field check looks at round a crop drawn from its pictures (src/inspect/scenes/Plant.tsx), as round the
    maize: its roots in the cut-away soil, the moisture probe, the mulch, the weeds, the drip line, the trap and the
    next plants in the row. */
const ground = (roots: string, trap: string, next: string): Part[] => [
  { id: 'base', label: 'Roots', at: { x: 250, y: 238, z: 2.0 }, normal: roots },
  { id: 'moisture', label: 'Soil moisture', at: { x: 150, y: 186, z: 2.6 }, normal: 'The probe reads moist, and soil from a finger deep holds together when you squeeze it.' },
  { id: 'soil', label: 'Soil cover', at: { x: 342, y: 202, z: 2.4 }, normal: 'Covered with mulch between the plants, not bare or cracked.' },
  { id: 'weeds', label: 'Weeds', at: { x: 300, y: 200, z: 2.6 }, normal: 'Bare of weeds in a hand’s width round the stem.' },
  { id: 'drip', label: 'Drip line', at: { x: 190, y: 209, z: 2.8 }, normal: 'A wet patch round every emitter while the line runs.' },
  { id: 'trap', label: 'Pest trap', at: { x: 440, y: 154, z: 2.6 }, normal: trap },
  { id: 'rows', label: 'Next plants', at: { x: 388, y: 119, z: 1.9 }, normal: next },
];
const ROOTS_SOIL = { label: 'Roots & soil', parts: ['base', 'moisture', 'soil'] };
const ROUND_FIELD = { label: 'Round it', parts: ['weeds', 'drip', 'trap', 'rows'] };

export const SUBJECTS: Partial<Record<SubjectId, SubjectDef>> = {
  cow: {
    id: 'cow',
    name: 'cow',
    title: 'Examine the cow',
    rail: 'Check the cow',
    whole: 'Whole cow',
    ground: '#f6dcae',
    group: 'cows',
    parts: PARTS.cows,
    sections: [
      { label: 'Head', parts: ['eyes', 'nose', 'mouth', 'ears'] },
      { label: 'Body', parts: ['breath', 'belly', 'temp', 'stance'] },
      { label: 'Udder, legs & dung', parts: ['udder', 'milk', 'hooves', 'dung'] },
      { label: 'Feed & water', parts: ['feed', 'water', 'tank'] },
    ],
    early: COW_EARLY,
  },
  hen: {
    id: 'hen',
    name: 'chicken',
    title: 'Examine the chicken',
    rail: 'Check the chicken',
    whole: 'Whole coop',
    ground: '#d8b07a',
    group: 'hens',
    parts: PARTS.hens,
    sections: [
      { label: 'Head', parts: ['comb', 'eye', 'beak', 'neck'] },
      { label: 'Body & legs', parts: ['feathers', 'vent', 'feet'] },
      { label: 'The coop', parts: ['droppings', 'perch', 'nest', 'eggs'] },
    ],
    early: HEN_EARLY,
  },
  plant: {
    id: 'plant',
    name: 'maize plant',
    title: 'Examine the plant',
    rail: 'Check the maize',
    whole: 'Whole plant',
    ground: '#efdab5',
    parts: [
      { id: 'tassel', label: 'Tassel', at: { x: 249, y: 30, z: 2.4 }, normal: 'Upright and open, shedding yellow pollen in the morning once the plant is full height.' },
      { id: 'whorl', label: 'Top leaves', at: { x: 253, y: 60, z: 2.6 }, normal: 'The young leaves at the top are clean and whole: no holes, no sawdust-like droppings.' },
      { id: 'silk', label: 'Silk', at: { x: 257, y: 113, z: 2.8 }, normal: 'Long, fresh silks out of the husk tip: each strand is one grain, waiting for pollen.' },
      { id: 'cob', label: 'Cob', at: { x: 238, y: 88, z: 2.6 }, normal: 'Husks tight and green, the cob filling out to the tip.' },
      { id: 'upper', label: 'Leaf colour', at: { x: 222, y: 55, z: 2.2 }, normal: 'Deep, even green from the top down, and flat even at midday.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 226, y: 124, z: 2.6 }, normal: 'Turn a leaf over: clean, no insects, no sticky shine.' },
      { id: 'lower', label: 'Lower leaves', at: { x: 222, y: 158, z: 2.4 }, normal: 'Green to the tip. The oldest leaves yellow first when the plant is hungry.' },
      { id: 'stem', label: 'Stem', at: { x: 250, y: 178, z: 2.6 }, normal: 'Firm and straight, no holes, no rot at the joints.' },
      { id: 'brace', label: 'Brace roots', at: { x: 250, y: 206, z: 2.8 }, normal: 'Brace roots growing down from the lowest joints into the soil, holding the plant upright.' },
      { id: 'base', label: 'Roots', at: { x: 262, y: 234, z: 2.3 }, normal: 'Pale, branching roots spreading wide; the soil round them crumbly, with worms in it.' },
      { id: 'moisture', label: 'Soil moisture', at: { x: 150, y: 186, z: 2.6 }, normal: 'The probe reads moist, and soil from a finger deep holds together when you squeeze it.' },
      { id: 'soil', label: 'Soil cover', at: { x: 342, y: 202, z: 2.4 }, normal: 'Covered with mulch between the plants, not bare or cracked.' },
      { id: 'weeds', label: 'Weeds', at: { x: 300, y: 200, z: 2.6 }, normal: 'Bare of weeds in a hand’s width round the stem.' },
      { id: 'drip', label: 'Drip line', at: { x: 190, y: 209, z: 2.8 }, normal: 'A wet patch round every emitter while the line runs.' },
      { id: 'trap', label: 'Pest trap', at: { x: 440, y: 154, z: 2.6 }, normal: 'The pheromone trap catches one or two moths a week: few moths, few eggs.' },
      { id: 'rows', label: 'Next plants', at: { x: 388, y: 119, z: 1.9 }, normal: 'The plants beside it look the same: problems spread down a row.' },
    ],
    sections: [
      { label: 'Top & cob', parts: ['tassel', 'whorl', 'silk', 'cob'] },
      { label: 'Leaves & stem', parts: ['upper', 'under', 'lower', 'stem'] },
      { label: 'Roots & soil', parts: ['brace', 'base', 'moisture', 'soil'] },
      { label: 'Round it', parts: ['weeds', 'drip', 'trap', 'rows'] },
    ],
    early: PLANT_EARLY,
  },
  beans: {
    id: 'beans',
    name: 'bean plant',
    title: 'Examine the beans',
    rail: 'Check the beans',
    whole: 'Whole plant',
    ground: '#efdab5',
    parts: [
      { id: 'young', label: 'Young tips', at: { x: 253, y: 30, z: 2.0 }, normal: 'The newest leaves open flat and clean: no curling, no insects.' },
      { id: 'flowers', label: 'Flowers', at: { x: 249, y: 112, z: 2.0 }, normal: 'Small lilac flowers in the leaf joints, staying on until the pods set.' },
      { id: 'pods', label: 'Pods', at: { x: 240, y: 112, z: 2.0 }, normal: 'Firm green pods filling evenly, no holes, no spots.' },
      { id: 'leaves', label: 'Leaves', at: { x: 198, y: 98, z: 2.0 }, normal: 'Three leaflets each, even green, no spots or rust.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 303, y: 153, z: 2.0 }, normal: 'Turn a leaf over: clean, no eggs, no insects.' },
      { id: 'stem', label: 'Stem', at: { x: 250, y: 194, z: 2.0 }, normal: 'Green and firm right down to the soil, not swollen or split.' },
      ...ground('White roots dotted with small pink nodules: they fix nitrogen from the air.', 'The pheromone trap catches one or two pod-borer moths a week.', 'The plants beside it look the same: viruses spread down a row.'),
    ],
    sections: [
      { label: 'Top & pods', parts: ['young', 'flowers', 'pods'] },
      { label: 'Leaves & stem', parts: ['leaves', 'under', 'stem'] },
      ROOTS_SOIL,
      ROUND_FIELD,
    ],
    early: BEANS_EARLY,
  },
  kale: {
    id: 'kale',
    name: 'kale plant',
    title: 'Examine the kale',
    rail: 'Check the kale',
    whole: 'Whole plant',
    ground: '#cfe8f0',
    parts: [
      { id: 'bud', label: 'Growing bud', at: { x: 240, y: 56, z: 2.8 }, normal: 'The bud at the top is tight and green: new leaves keep coming from it.' },
      { id: 'young', label: 'Young leaves', at: { x: 270, y: 74, z: 2.5 }, normal: 'Upright and whole, no holes, no caterpillars.' },
      { id: 'leaves', label: 'Big leaves', at: { x: 318, y: 102, z: 2.0 }, normal: 'Blue-green and crisp, the edges green to the tip.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 172, y: 142, z: 2.6 }, normal: 'Turn a leaf over: clean, no grey clusters, no eggs.' },
      { id: 'scars', label: 'Picking scars', at: { x: 240, y: 158, z: 2.6 }, normal: 'Clean, dry scars where leaves were cut off downwards.' },
      { id: 'stem', label: 'Stem', at: { x: 240, y: 204, z: 2.4 }, normal: 'Thick and firm down to the soil, no notches.' },
      ...bed('Strong white roots spreading out under the plant.', 'The plants beside it look the same: rot spreads down a wet row.'),
    ],
    sections: [
      { label: 'The top', parts: ['bud', 'young', 'leaves'] },
      { label: 'Under & stem', parts: ['under', 'scars', 'stem'] },
      { label: 'Roots & soil', parts: ['base', 'soil'] },
      ROUND_IT,
    ],
    early: KALE_EARLY,
  },
  tomato: {
    id: 'tomato',
    name: 'tomato plant',
    title: 'Examine the tomatoes',
    rail: 'Check the tomato',
    whole: 'Whole plant',
    ground: '#efdab5',
    parts: [
      { id: 'tip', label: 'Growing tip', at: { x: 233, y: 34, z: 2.0 }, normal: 'Fresh, flat new leaves at the top: no curling, no mines.' },
      { id: 'flowers', label: 'Flowers', at: { x: 238, y: 90, z: 2.0 }, normal: 'Yellow flowers opening on each truss; a tap on the truss helps them set.' },
      { id: 'fruit', label: 'Fruit', at: { x: 247, y: 132, z: 2.0 }, normal: 'Smooth, firm fruit, green to red, no dark patches underneath.' },
      { id: 'leaves', label: 'Leaves', at: { x: 170, y: 110, z: 2.0 }, normal: 'Even green leaflets, no spots, no pale tunnels.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 307, y: 127, z: 2.0 }, normal: 'Turn a leaf over: clean, no white flies lifting off.' },
      { id: 'stake', label: 'Stake & ties', at: { x: 264, y: 162, z: 2.0 }, normal: 'The stake firm, the ties loose loops in a figure of eight.' },
      { id: 'stem', label: 'Stem', at: { x: 249, y: 192, z: 2.0 }, normal: 'One main stem, firm and hairy, no side shoots in the joints.' },
      ...ground('Fine white roots spreading wide; no brown, rotten ones.', 'The pheromone trap catches a few tiny Tuta moths a week, not dozens.', 'The plants beside it look the same: wilt spreads along the row.'),
    ],
    sections: [
      { label: 'The top', parts: ['tip', 'flowers', 'fruit'] },
      { label: 'Leaves & stem', parts: ['leaves', 'under', 'stake', 'stem'] },
      ROOTS_SOIL,
      ROUND_FIELD,
    ],
    early: TOMATO_EARLY,
  },
  cabbage: {
    id: 'cabbage',
    name: 'cabbage',
    title: 'Examine the cabbage',
    rail: 'Check the cabbage',
    whole: 'Whole plant',
    ground: '#efdab5',
    parts: [
      { id: 'head', label: 'Head', at: { x: 258, y: 127, z: 2.0 }, normal: 'Pale, tight leaves wrapping round each other, the head growing firmer every week.' },
      { id: 'wrapper', label: 'Outer leaves', at: { x: 186, y: 120, z: 2.0 }, normal: 'Broad, blue-green and crisp, cupped round the head: they feed it.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 308, y: 160, z: 2.0 }, normal: 'Turn a leaf over: clean, no grey clusters, no eggs.' },
      { id: 'stem', label: 'Stem', at: { x: 250, y: 202, z: 2.0 }, normal: 'Short and firm under the head, no notches at the soil.' },
      ...ground('A strong white taproot with fine roots off it, smooth, no swellings.', 'The pheromone trap catches one or two diamondback moths a week.', 'The plants beside it look the same: rot spreads down a wet row.'),
    ],
    sections: [
      { label: 'Head & leaves', parts: ['head', 'wrapper', 'under', 'stem'] },
      ROOTS_SOIL,
      ROUND_FIELD,
    ],
    early: CABBAGE_EARLY,
  },
  spinach: {
    id: 'spinach',
    name: 'spinach plant',
    title: 'Examine the spinach',
    rail: 'Check the spinach',
    whole: 'Whole plant',
    ground: '#efdab5',
    parts: [
      { id: 'young', label: 'Young leaves', at: { x: 258, y: 84, z: 2.0 }, normal: 'New leaves coming from the middle, flat and clean, no flower stalk.' },
      { id: 'leaves', label: 'Leaf colour', at: { x: 204, y: 158, z: 2.0 }, normal: 'Dark, even green and glossy, no pale blotches.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 315, y: 120, z: 2.0 }, normal: 'Turn a leaf over: clean green, no grey fuzz, no insects.' },
      { id: 'stalks', label: 'Leaf stalks', at: { x: 255, y: 188, z: 2.0 }, normal: 'Crisp and green right down to the soil, not soft or dark at the base.' },
      ...ground('A tuft of fine pale roots spreading out under the plant.', 'The yellow sticky card catches only a few small flies a week.', 'The plants beside it look the same: wilt spreads along the row.'),
    ],
    sections: [
      { label: 'Leaves', parts: ['young', 'leaves', 'under', 'stalks'] },
      ROOTS_SOIL,
      ROUND_FIELD,
    ],
    early: SPINACH_EARLY,
  },
  yam: {
    id: 'yam',
    name: 'yam plant',
    title: 'Examine the yam',
    rail: 'Check the yam',
    whole: 'Whole plant',
    ground: '#efdab5',
    parts: [
      { id: 'tip', label: 'Vine tip', at: { x: 259, y: 52, z: 2.0 }, normal: 'The growing tip green and climbing, its new leaves flat and clean.' },
      { id: 'leaves', label: 'Leaves', at: { x: 232, y: 150, z: 2.0 }, normal: 'Glossy, heart-shaped and even green, no dark spots.' },
      { id: 'under', label: 'Leaf undersides', at: { x: 272, y: 118, z: 2.0 }, normal: 'Turn a leaf over: clean, no insects on the back or the soft vine.' },
      { id: 'vine', label: 'Vine & stake', at: { x: 257, y: 192, z: 2.2 }, normal: 'The vine twined up the stake, the stake firm in the mound.' },
      ...ground('Under the mound: the tuber smooth and firm, with fine white roots.', 'The yellow sticky card catches only a few small insects a week.', 'The vines beside it look the same: mosaic spreads along the row.'),
    ],
    sections: [
      { label: 'The vine', parts: ['tip', 'leaves', 'under', 'vine'] },
      { label: 'Tuber & soil', parts: ['base', 'moisture', 'soil'] },
      ROUND_FIELD,
    ],
    early: YAM_EARLY,
  },
  tractor: {
    id: 'tractor',
    name: 'tractor',
    title: 'Examine the tractor',
    rail: 'Check the tractor',
    whole: 'Whole tractor',
    ground: '#d9ecf3',
    parts: [
      { id: 'oil', label: 'Engine oil', at: { x: 204, y: 126, z: 2.4 }, normal: 'On the dipstick between the two marks, and clean enough to see through.' },
      { id: 'coolant', label: 'Radiator', at: { x: 114, y: 128, z: 2.3 }, normal: 'Coolant up to the line; the grille clear of chaff.' },
      { id: 'airFilter', label: 'Air filter', at: { x: 165, y: 108, z: 2.4 }, normal: 'The bowl empty and the filter light in colour.' },
      { id: 'belt', label: 'Fan belt', at: { x: 138, y: 164, z: 2.4 }, normal: 'Tight (it gives a finger’s width) with no cracks.' },
      { id: 'frontTyre', label: 'Front tyres', at: { x: 140, y: 224, z: 2.0 }, normal: 'Round at the bottom, no cuts, tread on them.' },
      { id: 'rearTyre', label: 'Rear tyres', at: { x: 296, y: 238, z: 1.9 }, normal: 'Even pressure both sides, the lugs whole, the side walls uncut.' },
      { id: 'nuts', label: 'Wheel nuts', at: { x: 334, y: 196, z: 2.2 }, normal: 'All there and tight, no rust streaks.' },
      { id: 'fuel', label: 'Fuel', at: { x: 233, y: 112, z: 2.4 }, normal: 'Enough diesel for the job, and no water in the filter bowl.' },
      { id: 'battery', label: 'Battery', at: { x: 257, y: 188, z: 2.4 }, normal: 'Clean, tight terminals; it starts first time.' },
      { id: 'lights', label: 'Lights', at: { x: 360, y: 98, z: 2.4 }, normal: 'Every light works, front and back.' },
      { id: 'seat', label: 'Seat & controls', at: { x: 312, y: 118, z: 2.0 }, normal: 'The seat belt clicks, the brakes hold, the PTO lever is off.' },
      { id: 'hydraulics', label: 'Hydraulics', at: { x: 390, y: 170, z: 2.2 }, normal: 'The arms lift and hold; no oil on the hoses or the ground.' },
      { id: 'hitch', label: 'Hitch & grease', at: { x: 414, y: 204, z: 2.3 }, normal: 'Pins in with their clips, every grease point fresh.' },
    ],
    sections: [
      { label: 'Engine', parts: ['oil', 'coolant', 'airFilter', 'belt'] },
      { label: 'Wheels', parts: ['frontTyre', 'rearTyre', 'nuts'] },
      { label: 'Fuel & power', parts: ['fuel', 'battery', 'lights'] },
      { label: 'Seat & back end', parts: ['seat', 'hydraulics', 'hitch'] },
    ],
    early: TRACTOR_EARLY,
  },
  farm: {
    id: 'farm',
    name: 'farm',
    title: 'Examine the farm',
    rail: 'Check the farm',
    whole: 'Whole farm',
    ground: '#bfe0ee',
    parts: [
      { id: 'hedge', label: 'Hedge', at: { x: 36, y: 124, z: 2.0 }, normal: 'Thick all along, with no paths pushed through.' },
      { id: 'gate', label: 'Gate', at: { x: 84, y: 148, z: 2.3 }, normal: 'Swings shut by itself and latches; the padlock works.' },
      { id: 'fence', label: 'Fence', at: { x: 220, y: 148, z: 2.0 }, normal: 'Tight wires, upright posts, nothing dug under.' },
      { id: 'beds', label: 'Beds', at: { x: 200, y: 204, z: 1.7 }, normal: 'Every bed the same green, no mounds, no gaps in the rows.' },
      { id: 'path', label: 'Paths', at: { x: 262, y: 252, z: 2.0 }, normal: 'Firm and clear, dry a day after rain.' },
      { id: 'ditch', label: 'Drainage ditch', at: { x: 420, y: 254, z: 2.0 }, normal: 'Clear, and the water runs off after rain.' },
      { id: 'store', label: 'Store', at: { x: 408, y: 166, z: 2.0 }, normal: 'Dry, the door tight to the floor, no droppings.' },
      { id: 'roof', label: 'Roof', at: { x: 420, y: 104, z: 2.2 }, normal: 'Every sheet nailed down; the gutters clear.' },
      { id: 'compost', label: 'Compost heap', at: { x: 65, y: 224, z: 2.0 }, normal: 'Warm and steaming inside, damp like a wrung-out cloth.' },
      { id: 'light', label: 'Security light', at: { x: 348, y: 70, z: 2.4 }, normal: 'Comes on at dusk and lights the yard all night.' },
      { id: 'kennel', label: 'Dog & kennel', at: { x: 456, y: 224, z: 2.0 }, normal: 'Water in the bowl, shade, the chain or run in good order.' },
    ],
    sections: [
      { label: 'Boundary', parts: ['hedge', 'gate', 'fence'] },
      { label: 'Fields', parts: ['beds', 'path', 'ditch'] },
      { label: 'Buildings', parts: ['store', 'roof', 'compost'] },
      { label: 'Safety', parts: ['light', 'kennel'] },
    ],
    early: FARM_EARLY,
  },
  water: {
    id: 'water',
    name: 'water setup',
    title: 'Examine the water setup',
    rail: 'Check the water',
    whole: 'All the water',
    ground: '#cfe6f0',
    parts: [
      { id: 'gutter', label: 'Gutters', at: { x: 84, y: 80, z: 2.4 }, normal: 'Clear along their length, sloping to the downpipe.' },
      { id: 'flush', label: 'First flush', at: { x: 139, y: 126, z: 2.2 }, normal: 'Emptied after each rain, so the dirty first water stays out of the tank.' },
      { id: 'lid', label: 'Tank lid', at: { x: 220, y: 76, z: 2.4 }, normal: 'Shut, with whole mesh: no light, no mosquitoes.' },
      { id: 'tank', label: 'Tank', at: { x: 220, y: 130, z: 1.7 }, normal: 'Dark and sealed; the gauge drops by what the farm uses.' },
      { id: 'stand', label: 'Tank stand', at: { x: 220, y: 192, z: 2.2 }, normal: 'Level, every leg sound: a full tank is tonnes of weight.' },
      { id: 'tap', label: 'Outlet tap', at: { x: 278, y: 162, z: 2.5 }, normal: 'Dry when shut.' },
      { id: 'pump', label: 'Pump', at: { x: 311, y: 203, z: 2.4 }, normal: 'Runs smooth and quiet, warm but not hot.' },
      { id: 'pipes', label: 'Pipes', at: { x: 356, y: 222, z: 2.2 }, normal: 'No wet patches along the buried line.' },
      { id: 'filter', label: 'Filter', at: { x: 387, y: 226, z: 2.6 }, normal: 'The mesh clean, rinsed every week.' },
      { id: 'drip', label: 'Drip lines', at: { x: 442, y: 240, z: 2.0 }, normal: 'Straight lines, a wet patch at every emitter.' },
      { id: 'trough', label: 'Cow trough', at: { x: 6, y: 240, z: 2.2 }, normal: 'Clean sides, full, the float valve quiet.' },
    ],
    sections: [
      { label: 'Catching rain', parts: ['gutter', 'flush', 'lid'] },
      { label: 'The tank', parts: ['tank', 'stand', 'tap'] },
      { label: 'Pump & pipes', parts: ['pump', 'pipes', 'filter'] },
      { label: 'Using it', parts: ['drip', 'trough'] },
    ],
    early: WATER_EARLY,
  },
  power: {
    id: 'power',
    name: 'power setup',
    title: 'Examine the power setup',
    rail: 'Check the power',
    whole: 'All the power',
    ground: '#cfe6f0',
    parts: [
      { id: 'panels', label: 'Solar panels', at: { x: 184, y: 64, z: 1.9 }, normal: 'Clean glass, in full sun from mid-morning to mid-afternoon.' },
      { id: 'mounts', label: 'Panel frame', at: { x: 302, y: 86, z: 2.4 }, normal: 'Every bolt tight; nothing moves in the wind.' },
      { id: 'cables', label: 'Cables', at: { x: 343, y: 104, z: 2.4 }, normal: 'In conduit, clipped down, the cover whole.' },
      { id: 'controller', label: 'Charge controller', at: { x: 335, y: 141, z: 2.4 }, normal: 'Green light: the battery full by early afternoon.' },
      { id: 'battery', label: 'Battery', at: { x: 256, y: 204, z: 2.1 }, normal: 'Cool, the water over the plates in every cell.' },
      { id: 'terminals', label: 'Terminals', at: { x: 266, y: 173, z: 2.6 }, normal: 'Clean, tight and greased.' },
      { id: 'inverter', label: 'Inverter', at: { x: 185, y: 158, z: 2.2 }, normal: 'Quiet, vents clear, no warning on the screen.' },
      { id: 'sockets', label: 'Sockets', at: { x: 106, y: 168, z: 2.4 }, normal: 'One or two plugs each, cool to the touch.' },
      { id: 'lights', label: 'Lights', at: { x: 130, y: 136, z: 2.5 }, normal: 'On only when someone needs them.' },
      { id: 'generator', label: 'Generator', at: { x: 428, y: 206, z: 2.0 }, normal: 'Oil clean and full; it starts on the first pull.' },
      { id: 'genFuel', label: 'Diesel', at: { x: 476, y: 218, z: 2.4 }, normal: 'Enough fresh diesel for a few cloudy days.' },
    ],
    sections: [
      { label: 'Panels', parts: ['panels', 'mounts', 'cables'] },
      { label: 'Storing it', parts: ['controller', 'battery', 'terminals'] },
      { label: 'Using it', parts: ['inverter', 'sockets', 'lights'] },
      { label: 'Backup', parts: ['generator', 'genFuel'] },
    ],
    early: POWER_EARLY,
  },
  fish: {
    id: 'fish',
    name: 'fish',
    title: 'Examine the fish',
    rail: 'Check the fish',
    whole: 'Whole pond',
    ground: '#cfe6e0',
    parts: [
      { id: 'mouth', label: 'Mouth', at: { x: 120, y: 150, z: 2.6 }, normal: 'Closed and whole, no sores at the lips. It gulps air only when the water is short of oxygen.' },
      { id: 'eyes', label: 'Eyes', at: { x: 151, y: 132, z: 2.8 }, normal: 'Clear, dark and bright. Not cloudy, not bulging.' },
      { id: 'gills', label: 'Gills', at: { x: 188, y: 148, z: 2.6 }, normal: 'Lift the gill cover: deep red and clean. Pale or brown gills are a sign.' },
      { id: 'fins', label: 'Fins', at: { x: 262, y: 98, z: 2.2 }, normal: 'Whole and spread wide, not ragged or frayed at the edges.' },
      { id: 'scales', label: 'Skin & scales', at: { x: 262, y: 150, z: 2.2 }, normal: 'Scales flat and shiny under a thin coat of slime: no red spots, no white tufts.' },
      { id: 'belly', label: 'Belly', at: { x: 250, y: 190, z: 2.4 }, normal: 'Firm and pale, not swollen or red.' },
      { id: 'tail', label: 'Tail', at: { x: 362, y: 148, z: 2.4 }, normal: 'Whole, with a strong flick when the fish is held.' },
      { id: 'swim', label: 'How they swim', at: { x: 400, y: 228, z: 1.9 }, normal: 'Together in a school, darting off when your shadow falls on the water.' },
      { id: 'surface', label: 'Water surface', at: { x: 250, y: 54, z: 2.0 }, normal: 'Calm at dawn: no fish gulping air at the top.' },
      { id: 'colour', label: 'Water colour', at: { x: 70, y: 214, z: 2.0 }, normal: 'Pea-green: a Secchi disc goes out of sight at 30 to 40 cm.' },
      { id: 'feed', label: 'Feeding spot', at: { x: 372, y: 72, z: 2.2 }, normal: 'The pellets are gone in 5 minutes, the fish boiling at the top for them.' },
      { id: 'inlet', label: 'Inlet screen', at: { x: 40, y: 80, z: 2.4 }, normal: 'The mesh whole and clear of leaves, fresh water trickling in.' },
      { id: 'bank', label: 'Bank', at: { x: 160, y: 26, z: 2.0 }, normal: 'Firm and grassed, with no wet patches or holes.' },
    ],
    sections: [
      { label: 'Head', parts: ['mouth', 'eyes', 'gills'] },
      { label: 'Body', parts: ['fins', 'scales', 'belly', 'tail'] },
      { label: 'The water', parts: ['swim', 'surface', 'colour'] },
      { label: 'Round the pond', parts: ['feed', 'inlet', 'bank'] },
    ],
    early: FISH_EARLY,
  },
};

/** The checks in the order the Farm checks page lists them. */
/** A check's parts as they are now: a crop at its stage of growth (src/inspect/growth.ts; the fullest plant when no
    stage is given), anything else as it is. */
export function defOf(id: SubjectId, stage?: Stage | null): SubjectDef {
  const g = GROWTH[id];
  return g ? growthDef(subjectOf(id), g, stage && g.pic[stage] ? stage : g.full) : subjectOf(id);
}

export const CHECK_ORDER: SubjectId[] = ['cow', 'hen', 'plant', 'tractor', 'farm', 'water', 'power', 'fish'];

export const subjectOf = (id: SubjectId) => SUBJECTS[id]!;
/** The crops, checked as one step ("Examine the plant"): the maize, then the others; each its own pictures. */
export const PLANTS: { id: SubjectId; label: string }[] = [
  { id: 'plant', label: 'Maize' },
  { id: 'beans', label: 'Beans' },
  { id: 'kale', label: 'Kale' },
  { id: 'tomato', label: 'Tomatoes' },
  { id: 'cabbage', label: 'Cabbage' },
  { id: 'spinach', label: 'Spinach' },
  { id: 'yam', label: 'Yam' },
];
export const isPlant = (id: SubjectId) => PLANTS.some(p => p.id === id);
export const subjectFor = (group: 'cows' | 'hens'): SubjectId => (group === 'cows' ? 'cow' : 'hen');
