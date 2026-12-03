/* Real photos beside each early sign of the plant checks: the sign as it looks on a real plant, and the same part of a
   healthy plant, so the player can match what the drawing shows to a real crop before choosing a fix (Dean,
   2026-12-01). Shown in a corner of the plant exam (src/inspect/ComparePanel.tsx) while the sign waits for a choice.

   A photo is a key: `r:<key>` is one of the crop-check photos already in the game (src/rounds/photos/<key>.webp), any
   other key is a file of its own in src/inspect/photos/<key>.webp. Every file has its credit (author, licence, page)
   in src/inspect/photos/credits.json. A key with no file yet shows a labelled empty frame instead: see
   src/inspect/photos/CREDITS.md for the list still to find.

   Kept free of the image files themselves, so the game's rules load in Node (the play-tests import them). */

export interface Shot {
  /** the photo: `r:<round photo key>` or a key under src/inspect/photos/ */
  key: string;
  /** under the photo: what it shows */
  caption: string;
}

export interface Compare {
  /** the sign on a real plant */
  sick: Shot;
  /** the same part, healthy */
  well: Shot;
}

/* The healthy halves, shared between signs that look at the same part. */
const W = {
  maizeWhorl: { key: 'r:healthy/maize/young/crop', caption: 'Young maize, the top leaves whole and clean' },
  maizeLeaf: { key: 'r:healthy/maize/grown/crop', caption: 'Deep, even green leaves from top to bottom' },
  maizeLeafFlat: { key: 'r:healthy/maize/grown/farm', caption: 'Leaves open and flat through the day' },
  maizeStalk: { key: 'r:healthy/maize/grown/pests', caption: 'Firm, straight stalks, no holes' },
  maizeTassel: { key: 'well/maize-tassel', caption: 'An open tassel shedding pollen' },
  maizeSilk: { key: 'well/maize-silk', caption: 'Long, fresh silks out of the husk' },
  maizeEar: { key: 'well/maize-ear', caption: 'A tight green husk, no holes' },
  maizeUpright: { key: 'r:healthy/maize/grown/farm', caption: 'Plants standing upright, held by their roots' },
  soil: { key: 'r:_normal/soil', caption: 'Dark, crumbly, moist soil' },
  cleanBed: { key: 'r:healthy/maize/young/farm', caption: 'Clean rows, no weeds round the plants' },
  drip: { key: 'r:healthy/tomato/young/crop', caption: 'Water dripping from every emitter' },
  mulch: { key: 'well/mulched-bed', caption: 'Soil covered with mulch between the plants' },
  trap: { key: 'well/pheromone-trap', caption: 'A pheromone trap in the field: one or two moths a week is usual' },
  beanTips: { key: 'r:healthy/beans/young/crop', caption: 'Young bean leaves open flat and clean' },
  beanFlowers: { key: 'well/bean-flowers', caption: 'Lilac flowers staying on until the pods set' },
  beanPods: { key: 'r:harvestEarly/beans/crop', caption: 'Firm green pods, no holes' },
  beanLeaves: { key: 'r:healthy/beans/grown/crop', caption: 'Even green leaves, no spots' },
  beanStem: { key: 'r:healthy/beans/young/pests', caption: 'A green, firm stem down to the soil' },
  beanNodules: { key: 'well/bean-nodules', caption: 'Roots dotted with pink nodules' },
  kaleLeaf: { key: 'r:healthy/kale/grown/pests', caption: 'Whole, crisp kale leaves' },
  kaleYoung: { key: 'r:healthy/kale/young/crop', caption: 'Clean young leaves, the leaf backs clear' },
  kalePlant: { key: 'r:healthy/kale/grown/crop', caption: 'Blue-green leaves, clean cut scars on the stem' },
  kaleRow: { key: 'r:healthy/kale/young/farm', caption: 'The row green from end to end' },
  cabbageHead: { key: 'well/cabbage-head', caption: 'A firm head wrapped in whole leaves' },
  cabbageRoots: { key: 'well/cabbage-roots', caption: 'Fine, branching white roots' },
  tomatoLeaf: { key: 'r:healthy/tomato/young/pests', caption: 'Even green leaflets, no spots or tunnels' },
  tomatoGreen: { key: 'r:harvestEarly/tomato/crop', caption: 'Smooth green fruit, clean underneath' },
  tomatoTied: { key: 'r:healthy/tomato/grown/farm', caption: 'Stems tied loosely to their stakes' },
  tomatoStaked: { key: 'r:healthy/tomato/grown/farm', caption: 'One main stem up each stake' },
  tomatoRow: { key: 'r:healthy/tomato/grown/farm', caption: 'The row standing up straight in the sun' },
  spinach: { key: 'well/spinach', caption: 'Dark, glossy leaves from the middle out' },
  spinachBed: { key: 'well/spinach-bed', caption: 'A bed of upright green spinach' },
  yamTip: { key: 'well/yam-vine-tip', caption: 'A yam vine tip, its new leaves flat and green' },
  yamLeaf: { key: 'well/yam-leaves', caption: 'Glossy, heart-shaped yam leaves' },
  yamStaked: { key: 'well/yam-staked', caption: 'Yam vines twined up their stakes' },
  yamTuber: { key: 'well/yam-tuber', caption: 'A freshly dug yam tuber, its skin whole' },
} satisfies Record<string, Shot>;

/* The bed's signs, the same under every crop (earlyFarm.ts BED_EARLY and FIELD_EARLY). */
const BED: Record<string, Compare> = {
  weedsBase: { sick: { key: 'r:weeds/maize/crop', caption: 'Weeds climbing and crowding round a crop' }, well: W.cleanBed },
  dripBlock: { sick: { key: 'sick/drip-blocked', caption: 'A blocked emitter: dry soil while the line runs' }, well: W.drip },
  soilCrack: { sick: { key: 'r:drought/soil', caption: 'Bare soil dried out and cracking' }, well: W.mulch },
  dryDeep: { sick: { key: 'sick/dry-soil', caption: 'Soil dry a finger deep: it crumbles and will not hold' }, well: W.soil },
};

/** Each early sign of the crops (earlyFarm.ts), by its id. */
export const COMPARE: Record<string, Compare> = {
  ...BED,

  // maize
  whorlFrass: { sick: { key: 'r:armyworm/maize/crop', caption: 'Fall armyworm: ragged holes and frass in the whorl' }, well: W.maizeWhorl },
  yellowV: { sick: { key: 'sick/maize-nitrogen', caption: 'Short of nitrogen: yellow down the middle of old leaves' }, well: W.maizeLeaf },
  aphids: { sick: { key: 'sick/maize-aphids', caption: 'Corn leaf aphids packed on a maize leaf' }, well: W.maizeLeaf },
  leafRoll: { sick: { key: 'r:drought/maize/crop', caption: 'Thirsty maize: the leaves rolled into tubes' }, well: W.maizeLeafFlat },
  stemHole: { sick: { key: 'sick/maize-stem-borer', caption: 'Stem borer: holes and frass in the stalk' }, well: W.maizeStalk },
  silkCut: { sick: { key: 'sick/maize-silk-beetle', caption: 'Rootworm beetles feeding on maize silks' }, well: W.maizeSilk },
  smut: { sick: { key: 'sick/maize-smut', caption: 'Common smut: grey, swollen galls' }, well: W.maizeTassel },
  earHole: { sick: { key: 'sick/maize-earworm', caption: 'An earworm inside the cob, eating the grain' }, well: W.maizeEar },
  lodging: { sick: { key: 'sick/maize-lodging', caption: 'Root lodging: the plants lean and fall' }, well: W.maizeUpright },
  grubs: { sick: { key: 'sick/white-grub', caption: 'A white grub curled in the soil by the roots' }, well: W.soil },
  moths: { sick: { key: 'sick/armyworm-moth', caption: 'The fall armyworm moth the trap catches' }, well: W.trap },
  streak: { sick: { key: 'r:virus/maize/pests', caption: 'Virus streaks: broken yellow lines along a maize leaf' }, well: W.maizeStalk },

  // beans
  beanAphids: { sick: { key: 'r:aphids/beans/pests', caption: 'Black bean aphids packed on a shoot' }, well: W.beanTips },
  flowerDrop: { sick: { key: 'sick/bean-flower-drop', caption: 'Bare flower stalks, flowers fallen on the soil' }, well: W.beanFlowers },
  podBorer: { sick: { key: 'sick/bean-pod-borer', caption: 'A legume pod borer caterpillar eating its way in' }, well: W.beanPods },
  rust: { sick: { key: 'r:disease/beans/pests', caption: 'Bean rust: orange-brown pustules on a leaf' }, well: W.beanLeaves },
  beanFly: { sick: { key: 'sick/bean-fly', caption: 'The bean fly, whose maggots split the stem at the base' }, well: W.beanStem },
  noNodules: { sick: { key: 'sick/bean-no-nodules', caption: 'Bean roots with no nodules on them' }, well: W.beanNodules },
  podMoths: { sick: { key: 'sick/pod-borer-moth', caption: 'The pod borer moth the trap catches' }, well: W.trap },
  mosaic: { sick: { key: 'sick/bean-mosaic', caption: 'Bean mosaic: light and dark green patches, puckered' }, well: W.beanLeaves },

  // kale
  holes: { sick: { key: 'sick/dbm-holes', caption: 'Diamondback moth: pinholes, and the small green caterpillar' }, well: W.kaleLeaf },
  kaleAphids: { sick: { key: 'r:aphids/kale/pests', caption: 'Grey, waxy cabbage aphids on a kale leaf' }, well: W.kaleYoung },
  blackRot: { sick: { key: 'r:disease/kale/pests', caption: 'Black rot: a yellow V from the edge, veins turned black' }, well: W.kalePlant },
  tornScars: { sick: { key: 'sick/kale-torn-scar', caption: 'A leaf torn off, the scar going soft and brown' }, well: W.kalePlant },
  cutworm: { sick: { key: 'sick/cutworm', caption: 'A cutworm curled in the soil' }, well: W.kaleYoung },
  rowYellow: { sick: { key: 'r:disease/kale/crop', caption: 'Black rot: yellowing leaves with dark veins' }, well: W.kaleRow },

  // tomatoes
  mines: { sick: { key: 'sick/tuta-mines', caption: 'Tuta absoluta: pale mines between the leaf skins' }, well: W.tomatoLeaf },
  blight: { sick: { key: 'sick/early-blight', caption: 'Early blight: a brown spot in rings like a target' }, well: W.tomatoLeaf },
  whitefly: { sick: { key: 'sick/whitefly', caption: 'Whiteflies under a leaf' }, well: W.tomatoLeaf },
  ber: { sick: { key: 'sick/blossom-end-rot', caption: 'Blossom end rot: a dark, sunken patch under the fruit' }, well: W.tomatoGreen },
  tightTie: { sick: { key: 'sick/tomato-tight-tie', caption: 'A tie cutting into the stem' }, well: W.tomatoTied },
  suckers: { sick: { key: 'sick/tomato-sucker', caption: 'A side shoot growing in a leaf joint' }, well: W.tomatoStaked },
  tutaMoths: { sick: { key: 'sick/tuta-moth', caption: 'The Tuta absoluta moth the trap catches' }, well: W.trap },
  wilt: { sick: { key: 'r:drought/tomato/farm', caption: 'Bacterial wilt: whole plants hanging down' }, well: W.tomatoRow },

  // cabbage
  cabHoles: { sick: { key: 'sick/dbm-caterpillar', caption: 'A diamondback moth caterpillar and its windows in a leaf' }, well: W.cabbageHead },
  headSplit: { sick: { key: 'sick/cabbage-split', caption: 'A head burst open along one side' }, well: W.cabbageHead },
  cabRot: { sick: { key: 'r:disease/kale/pests', caption: 'Black rot: a yellow V from the edge, veins turned black' }, well: W.cabbageHead },
  cabAphids: { sick: { key: 'sick/cabbage-aphids', caption: 'Grey, waxy cabbage aphids on a leaf' }, well: W.cabbageHead },
  cabCutworm: { sick: { key: 'sick/cutworm', caption: 'A cutworm curled in the soil' }, well: W.kaleYoung },
  clubroot: { sick: { key: 'sick/clubroot', caption: 'Clubroot: thick, knobbly roots' }, well: W.cabbageRoots },
  dbmMoths: { sick: { key: 'sick/dbm-moth', caption: 'The diamondback moth the trap catches' }, well: W.trap },
  cabRowRot: { sick: { key: 'r:disease/kale/farm', caption: 'Black rot spreading through a cabbage bed' }, well: W.kaleRow },

  // spinach
  spinAphids: { sick: { key: 'sick/green-aphids', caption: 'Green peach aphids packed on young leaves' }, well: W.spinach },
  bolt: { sick: { key: 'sick/spinach-bolting', caption: 'Bolting spinach: a flower stalk up from the middle' }, well: W.spinach },
  leafMiner: { sick: { key: 'sick/spinach-leafminer', caption: 'Leafminer: a pale, papery blotch in the leaf' }, well: W.spinach },
  mildew: { sick: { key: 'sick/spinach-mildew', caption: 'Downy mildew: grey-violet fuzz under a yellow patch' }, well: W.spinach },
  crownRot: { sick: { key: 'sick/spinach-crown-rot', caption: 'Stalks gone dark and soft at the soil' }, well: W.spinach },
  minerFlies: { sick: { key: 'sick/leafminer-fly', caption: 'The black-and-yellow leafminer fly' }, well: W.trap },
  rowWilt: { sick: { key: 'sick/spinach-wilt', caption: 'Fusarium wilt: plants hanging yellow in the row' }, well: W.spinachBed },
  // yam (no photos yet: each shows a labelled frame, listed in photos/CREDITS.md)
  yamMosaic: { sick: { key: 'sick/yam-mosaic', caption: 'Yam mosaic: mottled, crinkled young leaves' }, well: W.yamTip },
  anthracnose: { sick: { key: 'sick/yam-anthracnose', caption: 'Anthracnose: dark spots ringed with yellow' }, well: W.yamLeaf },
  yamAphids: { sick: { key: 'sick/yam-aphids', caption: 'Aphids packed under a yam leaf' }, well: W.yamLeaf },
  vineDown: { sick: { key: 'sick/yam-vine-down', caption: 'A yam vine slipped off its stake onto the mound' }, well: W.yamStaked },
  yamBeetle: { sick: { key: 'sick/yam-beetle', caption: 'Yam beetle holes in a tuber' }, well: W.yamTuber },
};

/** The real-plant photos for a sign, if it has them. */
export const compareOf = (id: string): Compare | undefined => COMPARE[id];
