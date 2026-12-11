import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'rice' as const;

export const rice: Seed = {
  id,
  commonName: 'Rice',
  scientificName: 'Oryza sativa',
  family: 'Poaceae',
  category: 'Cereal grain',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'Rice is a cereal grain whose starchy endosperm feeds more people than any other single food. Over half the world’s population eats it daily.',
    'The grain is protected first by a tough husk and then by a thin bran layer. Milling removes both, leaving the white endosperm — and removing most of the grain’s micronutrients with them.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Monocot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Endosperm' },
    { icon: 'germination', label: 'Germination', value: '3–5 days' },
    { icon: 'importance', label: 'Importance', value: 'Primary staple' },
  ],

  lengthMm: 8,

  material: {
    roughness: [0.2, 0.46],
    specular: 0.5,
    sheen: 0.24,
    sheenColor: '#fffaf0',
    translucency: 0.55,
    subsurfaceColor: '#f2ead6',
    fresnel: 0.34,
    microVariation: 0.09,
    microScale: 30,
    fuzz: 0.02,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Grain',
      caption: 'External morphology — the husked grain and its ridges.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.28, pitch: 0.13, zoom: 1.02, targetY: 0.5 },
      hotspots: [
        {
          id: 'apiculus',
          title: 'Apiculus',
          subtitle: 'Pointed tip',
          tissue: 'surface',
          position: [0, 0.94, 0.06],
          detail:
            'The sharp apex of the grain, sometimes drawn out into a long awn in wild and weedy rices. Domestication selected against the awn — it made threshing and handling far easier.',
          side: 'right',
          order: 0,
        },
        {
          id: 'lemma',
          title: 'Lemma and palea',
          subtitle: 'Interlocking husk',
          tissue: 'coat',
          position: [0.07, 0.62, 0.1],
          detail:
            'Two hardened, silica-rich bracts that clasp together around the grain. This husk is roughly 20% of the harvested weight and is stripped first at the mill; it is too abrasive and indigestible to eat.',
          side: 'right',
          order: 1,
        },
        {
          id: 'ridges',
          title: 'Surface ridges',
          subtitle: 'Vascular ribbing',
          tissue: 'surface',
          position: [-0.07, 0.42, 0.09],
          detail:
            'Longitudinal ribs running the length of the husk mark the vascular bundles that fed the developing grain. Their pattern and the fine hairs between them are used to identify rice varieties.',
          side: 'left',
          order: 0,
        },
        {
          id: 'base',
          title: 'Grain base',
          subtitle: 'Embryo end',
          tissue: 'embryo',
          position: [0, 0.06, 0.07],
          detail:
            'The embryo sits at this end, on the same side as the ventral surface. Rice germinates from the base upward, and unusually among cereals it can do so while completely submerged.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'section',
      label: 'Longitudinal Section',
      caption: 'Internal anatomy — endosperm, bran layers and embryo.',
      file: model(id, 'section'),
      thumbnail: viewThumb(id, 'section'),
      framing: { yaw: 0, pitch: 0.04, zoom: 0.95, targetY: 0.5 },
      hotspots: [
        {
          id: 'bran',
          title: 'Bran',
          subtitle: 'Pericarp and testa (Protective layers)',
          tissue: 'coat',
          position: [0.105, 0.8, 0.05],
          detail:
            'A thin brown coat left behind once the husk is removed. Brown rice is simply rice with this layer intact — it carries the oil, fibre and most of the B vitamins, and it is what polishing takes away.',
          side: 'right',
          order: 0,
        },
        {
          id: 'aleurone',
          title: 'Aleurone',
          subtitle: 'Living enzyme layer',
          tissue: 'transfer',
          position: [0.095, 0.6, 0.06],
          detail:
            'A living cell layer inside the bran, dense with protein and oil bodies. It manufactures the enzymes of germination — and because milling removes it, it is also the layer whose loss caused historic beriberi epidemics in rice-eating populations.',
          side: 'right',
          order: 1,
        },
        {
          id: 'endosperm',
          title: 'Endosperm',
          subtitle: 'Storage tissue (Starchy)',
          tissue: 'storage',
          position: [-0.05, 0.64, 0.08],
          detail:
            'Almost pure starch, and the part eaten as white rice. The ratio of amylose to amylopectin within it decides the cooked texture: high amylose gives separate, firm grains; low amylose gives soft, sticky rice.',
          side: 'left',
          order: 0,
        },
        {
          id: 'embryo',
          title: 'Embryo',
          subtitle: 'Plumule and radicle',
          tissue: 'embryo',
          position: [0.085, 0.42, 0.08],
          detail:
            'A small embryo tucked against the base of the grain — only 2–3% of its weight. Rice embryos are exceptionally tolerant of low oxygen, allowing seedlings to establish in flooded paddies where most cereals would drown.',
          side: 'right',
          order: 2,
        },
        {
          id: 'radicle',
          title: 'Radicle',
          subtitle: 'Embryonic root',
          tissue: 'embryo',
          position: [0.02, 0.24, 0.08],
          detail:
            'The first root. In flooded conditions the shoot often emerges before it, an inversion of the usual cereal sequence that lets the seedling reach air before it commits to rooting.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Grain',
      caption: 'Biological development — shoot elongation and rooting.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.1, pitch: 0.08, zoom: 0.94, targetY: 0.48 },
      hotspots: [
        {
          id: 'coleoptile',
          title: 'Coleoptile',
          subtitle: 'Shoot sheath',
          tissue: 'growth',
          position: [0.03, 0.82, 0.04],
          detail:
            'Under water the rice coleoptile elongates dramatically, driven by ethanolic fermentation rather than normal respiration. It is racing to reach air — a trait no other major cereal shares.',
          side: 'right',
          order: 0,
        },
        {
          id: 'mesocotyl',
          title: 'Mesocotyl',
          subtitle: 'Elongating stem',
          tissue: 'growth',
          position: [0, 0.64, 0.05],
          detail:
            'The segment linking grain to shoot. Its extension is tuned to sowing depth and to whether the seedling finds itself in air or water.',
          side: 'right',
          order: 1,
        },
        {
          id: 'husk-remnant',
          title: 'Husk and grain',
          subtitle: 'Reserve still attached',
          tissue: 'storage',
          position: [-0.02, 0.5, 0.1],
          detail:
            'The husk stays on while the endosperm inside is consumed. Rice seedlings live off the grain for roughly the first two weeks, which is why nursery-raised seedlings transplant so reliably.',
          side: 'left',
          order: 0,
        },
        {
          id: 'seminal-root',
          title: 'Seminal root',
          subtitle: 'First root',
          tissue: 'growth',
          position: [-0.05, 0.14, 0.05],
          detail:
            'A single seminal root appears first, later joined by adventitious roots from the stem base. Those later roots develop air channels that carry oxygen down into waterlogged soil.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'Rice is a monocot cereal seed from the grass family (Poaceae).',
    chips: ['Monocot', 'Poaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'The endosperm is the starch-rich tissue eaten as white rice, storing energy for the embryo.',
    chips: ['Starch reserve'],
    illustration: img(id, 'storage'),
    illustrationSrcSet: imgSet(id, 'storage'),
  },

  embryoParts: {
    body: 'The embryo contains three key parts.',
    chips: ['Single cotyledon'],
    parts: ['Plumule (shoot)', 'Scutellum (cotyledon)', 'Radicle (root)'],
    illustration: img(id, 'hero'),
    illustrationSrcSet: imgSet(id, 'hero'),
  },

  germination: {
    body: 'Under the right conditions, the grain germinates and grows.',
    chips: ['3–5 days', 'Flood-tolerant'],
    video: {
      id: 'i9RQX1oGtEs',
      title: 'AMAZING SEED GERMINATION TIME-LAPSE #2 RICE',
      channel: 'OGNIS Lab.',
    },
    stages: [
      { label: 'Water uptake', detail: 'The grain imbibes water; rice can do so fully submerged.' },
      { label: 'Coleoptile elongates', detail: 'The shoot stretches toward air, often before rooting.' },
      { label: 'Roots establish', detail: 'The seminal root anchors and adventitious roots follow.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Rice is grown across tropical and subtropical Asia, and wherever water can be held on a field.',
    chips: [],
    climate: 'Thrives in 20–35°C',
    rainfall: 'High rainfall or irrigation',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Rice is the primary staple for more than half of humanity.',
    chips: ['Primary staple'],
    categories: [
      { icon: 'food', label: 'Food' },
      { icon: 'starch', label: 'Starch' },
      { icon: 'oil', label: 'Bran oil' },
      { icon: 'industrial', label: 'Husk fuel' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'Rice was domesticated in the Yangtze basin around 9,000 years ago and independently in Africa as a separate species. It now feeds more people as a direct staple than any other crop.',
        'What makes rice unusual is not the grain itself — a fairly typical cereal caryopsis — but its tolerance of flooding, which lets it be grown in standing water where weeds cannot follow.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Asian rice, Oryza sativa, splits into two main subspecies: indica, generally long-grained and grown in the tropics, and japonica, shorter-grained and suited to temperate and upland conditions.',
      ],
      points: [
        'Family: Poaceae (true grasses)',
        'Fruit type: caryopsis enclosed in a persistent husk',
        'Subspecies: indica and japonica',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'The harvested unit — paddy or rough rice — is the grain plus its husk of interlocking lemma and palea. Remove the husk and you have brown rice: endosperm, bran and embryo. Remove the bran and embryo and you have white rice.',
        'Every milling step trades nutrition for shelf life. Bran oil goes rancid, so polished white rice keeps far longer in hot, humid climates.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The endosperm is essentially pure starch. Its amylose content, which varies from under 2% in glutinous rices to over 25% in some indica types, is the single best predictor of how the cooked grain behaves.',
        'Low amylose gives soft, clingy grains suited to sushi and sticky rice. High amylose gives dry, separate grains that suit pilaf and biryani.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The rice embryo is small — 2–3% of grain weight — but remarkably capable. It can respire anaerobically for long enough to drive coleoptile elongation through several centimetres of water.',
      ],
      points: [
        'Plumule — shoot apex under the coleoptile',
        'Radicle — first root, sheathed by the coleorhiza',
        'Scutellum — cotyledon transferring sugars from the endosperm',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Rice germinates readily at 20–35°C and, unlike wheat or maize, will germinate under water. Submerged, it switches to fermentation, elongates the coleoptile first, and only roots once the shoot has reached air.',
        'This inverted sequence is the biological basis of direct-seeded flooded rice systems.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Most rice is transplanted as seedlings into puddled, flooded fields. The standing water suppresses weeds, buffers temperature, and mobilises soil nutrients — but it also makes paddy rice a significant source of methane.',
        'Semi-dwarf varieties released from the 1960s onward roughly doubled Asian rice yields by allowing heavy fertiliser use without the crop falling over.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Rice supplies about 20% of global dietary energy and is the dominant calorie source across much of Asia. Because it is mostly consumed in the country that grows it, rice markets are thin and price spikes can be severe.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Rice is the only major cereal that germinates and grows in standing water.',
        'Removing the aleurone during polishing caused widespread beriberi — thiamine deficiency — in the 19th century.',
        'Rice husk is silica-rich and is burned as fuel or used in cement.',
        'Golden Rice was engineered to make beta-carotene in the endosperm, a tissue that normally makes none.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'What is removed from brown rice to produce white rice?',
      options: [
        'The husk',
        'The bran layers and embryo',
        'The endosperm',
        'The aleurone only',
      ],
      answer: 1,
      explanation:
        'Husking gives brown rice. Polishing then removes the bran layers and the embryo, leaving the starchy endosperm as white rice.',
    },
    {
      prompt: 'Which property of the endosperm best predicts cooked rice texture?',
      options: ['Protein content', 'Amylose content', 'Grain length', 'Bran thickness'],
      answer: 1,
      explanation:
        'Amylose content governs stickiness. Low amylose gives soft, clingy grains; high amylose gives firm, separate ones.',
    },
    {
      prompt: 'What makes rice unusual among the major cereals?',
      options: [
        'It has no endosperm',
        'It is a dicot',
        'It can germinate and grow submerged in water',
        'It stores food in cotyledons',
      ],
      answer: 2,
      explanation:
        'Rice tolerates flooding. Submerged, it respires anaerobically and elongates its coleoptile to reach air before rooting.',
    },
    {
      prompt: 'The rice husk is formed from which structures?',
      options: [
        'Pericarp and testa',
        'Lemma and palea',
        'Aleurone and scutellum',
        'Coleoptile and coleorhiza',
      ],
      answer: 1,
      explanation:
        'The husk is two hardened, silica-rich bracts — the lemma and palea — that clasp around the grain.',
    },
    {
      prompt: 'Why did heavily polished rice cause beriberi historically?',
      options: [
        'Polishing added a toxic compound',
        'Polishing removed the thiamine-rich aleurone and embryo',
        'Polished rice cannot be digested',
        'Polishing destroyed the endosperm starch',
      ],
      answer: 1,
      explanation:
        'Thiamine is concentrated in the aleurone and embryo. Removing them left a diet dangerously low in vitamin B1.',
    },
  ],

  searchTerms: [
    'paddy', 'husk', 'lemma', 'palea', 'bran', 'aleurone', 'endosperm', 'amylose',
    'indica', 'japonica', 'monocot', 'cereal', 'flooded', 'oryza', 'white rice', 'brown rice',
  ],
};
