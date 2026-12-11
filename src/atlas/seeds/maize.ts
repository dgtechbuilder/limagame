import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'maize' as const;

export const maize: Seed = {
  id,
  commonName: 'Maize',
  scientificName: 'Zea mays',
  family: 'Poaceae',
  category: 'Cereal grain',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'Maize is a cereal grain with a large endosperm that stores food for the developing embryo. It is one of the most important staple crops worldwide.',
    'The seed contains a nutrient-rich endosperm and a single cotyledon (scutellum) that transfers nutrients and supports early growth until the seedling can photosynthesise.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Monocot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Endosperm' },
    { icon: 'germination', label: 'Germination', value: '5–7 days' },
    { icon: 'importance', label: 'Importance', value: 'Staple crop' },
  ],

  lengthMm: 11,

  material: {
    roughness: [0.22, 0.52],
    specular: 0.55,
    sheen: 0.34,
    sheenColor: '#fff0c9',
    translucency: 0.42,
    subsurfaceColor: '#f0c265',
    fresnel: 0.35,
    microVariation: 0.1,
    microScale: 26,
    fuzz: 0,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Seed',
      caption: 'External morphology — the intact kernel and its pericarp.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.34, pitch: 0.15, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'crown',
          title: 'Crown',
          subtitle: 'Dented upper surface',
          tissue: 'surface',
          position: [0, 0.93, 0.14],
          detail:
            'The broad upper end of the kernel. In dent maize the crown collapses inward as the soft starch at the centre dries and shrinks faster than the hard starch around it — the dent that gives the type its name.',
          side: 'right',
          order: 0,
        },
        {
          id: 'pericarp-face',
          title: 'Pericarp',
          subtitle: 'Outer fruit wall',
          tissue: 'coat',
          position: [0.12, 0.6, 0.26],
          detail:
            'A tough, waxy, translucent skin only a few cell layers thick. Because maize is a caryopsis — a one-seeded fruit — this outer layer is fruit wall rather than true seed coat, and it is fused to the seed inside.',
          side: 'right',
          order: 1,
        },
        {
          id: 'germ-face',
          title: 'Germ side',
          subtitle: 'Embryo beneath the surface',
          tissue: 'embryo',
          position: [-0.06, 0.32, 0.25],
          detail:
            'One flat face of the kernel is paler and slightly depressed. The embryo lies directly beneath it, which is why millers can separate the germ mechanically before grinding the rest of the kernel into flour.',
          side: 'left',
          order: 0,
        },
        {
          id: 'tip-cap',
          title: 'Tip cap',
          subtitle: 'Attachment scar',
          tissue: 'surface',
          position: [0, 0.09, 0.1],
          detail:
            'The point where the kernel was attached to the cob. Water and oxygen enter here first during imbibition, making the tip cap the effective gateway to germination.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'section',
      label: 'Longitudinal Section',
      caption: 'Internal anatomy — endosperm, scutellum and embryonic axis.',
      file: model(id, 'section'),
      thumbnail: viewThumb(id, 'section'),
      framing: { yaw: 0, pitch: 0.05, zoom: 0.94, targetY: 0.5 },
      hotspots: [
        {
          id: 'pericarp',
          title: 'Pericarp',
          subtitle: 'Seed coat (Protective layer)',
          tissue: 'coat',
          position: [0.2, 0.8, 0.06],
          detail:
            'The outer protective wall. It resists fungal attack, insect damage and water loss during storage, and controls the rate at which water reaches the living tissues inside.',
          side: 'right',
          order: 0,
        },
        {
          id: 'endosperm',
          title: 'Endosperm',
          subtitle: 'Storage tissue (Starchy)',
          tissue: 'storage',
          position: [-0.15, 0.62, 0.1],
          detail:
            'Around 80–85% of the kernel by weight and almost pure starch, packed into cells as granules. It is dead tissue at maturity — a food store, not a living organ — and it is what makes maize a staple carbohydrate crop.',
          side: 'left',
          order: 0,
        },
        {
          id: 'scutellum',
          title: 'Scutellum',
          subtitle: 'Cotyledon (Food transfer)',
          tissue: 'transfer',
          position: [0.115, 0.4, 0.09],
          detail:
            'The single modified cotyledon of a grass seed, and about 90% of the germ by volume. It never emerges above ground; instead it secretes enzymes into the endosperm, digests the stored starch, and passes the sugars to the growing embryo.',
          side: 'right',
          order: 1,
        },
        {
          id: 'plumule',
          title: 'Plumule',
          subtitle: 'Embryonic shoot',
          tissue: 'embryo',
          position: [0.045, 0.6, 0.085],
          detail:
            'The shoot apex with its first folded leaves, sheathed in a protective coleoptile. It pushes straight up through the soil, and only splits open once it reaches light.',
          side: 'right',
          order: 2,
        },
        {
          id: 'radicle',
          title: 'Radicle',
          subtitle: 'Embryonic root',
          tissue: 'embryo',
          position: [-0.055, 0.19, 0.09],
          detail:
            'The first root. It emerges before the shoot, anchoring the seedling and taking up water — which is why a germinating grain always sends a root down before a shoot up.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Seed',
      caption: 'Biological development — root system and emerging shoot.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.12, pitch: 0.1, zoom: 0.94, targetY: 0.48 },
      hotspots: [
        {
          id: 'coleoptile',
          title: 'Coleoptile',
          subtitle: 'Shoot sheath',
          tissue: 'growth',
          position: [0.095, 0.85, 0.04],
          detail:
            'A hollow protective sleeve around the first leaves. It drills upward through the soil, taking the abrasion so the delicate leaf tissue inside stays intact, then stops growing once light reaches it.',
          side: 'right',
          order: 0,
        },
        {
          id: 'mesocotyl',
          title: 'Mesocotyl',
          subtitle: 'Elongating stem',
          tissue: 'growth',
          position: [0.05, 0.64, 0.05],
          detail:
            'The stem segment between the seed and the coleoptile. Its length is set by how deep the seed was sown — deep-planted maize simply extends the mesocotyl further to reach the surface.',
          side: 'right',
          order: 1,
        },
        {
          id: 'spent-endosperm',
          title: 'Spent endosperm',
          subtitle: 'Reserve being consumed',
          tissue: 'storage',
          position: [-0.1, 0.6, 0.09],
          detail:
            'The kernel is still attached and still feeding the seedling. Its starch is being enzymatically broken down and withdrawn; by the time three leaves have expanded, the reserve is exhausted and the plant is fully self-supporting.',
          side: 'left',
          order: 0,
        },
        {
          id: 'seminal-roots',
          title: 'Seminal roots',
          subtitle: 'First root system',
          tissue: 'growth',
          position: [-0.03, 0.24, 0.04],
          detail:
            'The radicle plus several seminal roots that follow it. This temporary system sustains the seedling for its first weeks before permanent nodal roots take over from the stem base.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'Maize is a monocot cereal seed from the grass family (Poaceae).',
    chips: ['Monocot', 'Poaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'The endosperm is the starch-rich tissue that stores food and energy for the developing embryo.',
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
    body: 'Under the right conditions, the seed germinates and grows.',
    chips: ['5–7 days', 'Hypogeal'],
    video: {
      id: 'yTxSWarS99Q',
      title: 'Corn Germination Time Lapse - 31 Days【macro-4K】|Soil Cross Section|',
      channel: 'Photo Owl Time Lapse',
    },
    stages: [
      { label: 'Water uptake', detail: 'The kernel imbibes water through the tip cap and swells.' },
      { label: 'Radicle emerges', detail: 'The root breaks through the pericarp and anchors the seedling.' },
      { label: 'Plumule grows', detail: 'The coleoptile drives upward and the first leaf unfurls.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Maize grows in warm to temperate regions worldwide.',
    chips: [],
    climate: 'Thrives in 18–32°C',
    rainfall: 'Moderate to high rainfall',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Maize is a versatile crop vital to food security and the global economy.',
    chips: ['Global staple crop'],
    categories: [
      { icon: 'food', label: 'Food' },
      { icon: 'feed', label: 'Feed' },
      { icon: 'starch', label: 'Starch' },
      { icon: 'biofuel', label: 'Biofuel' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'Maize was domesticated from the wild grass teosinte in southern Mexico roughly 9,000 years ago. Selection turned a plant with a few shattering seeds into one bearing hundreds of kernels held firmly on a cob — a change so complete that maize can no longer disperse its own seed without human help.',
        'Today it is the highest-tonnage cereal on Earth. Studying a single kernel explains most of that success: an unusually large starch reserve, a protective fruit wall, and an embryo positioned to exploit both.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Maize belongs to Poaceae, the grasses, and is a monocotyledon — its embryo carries a single cotyledon rather than the pair found in beans and peas.',
      ],
      points: [
        'Family: Poaceae (true grasses)',
        'Fruit type: caryopsis — a one-seeded dry fruit with the wall fused to the seed',
        'Embryo: monocotyledonous, cotyledon modified into a scutellum',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'Cut a kernel lengthwise and three regions appear. The pericarp is the thin, waxy outer wall. The endosperm fills most of the interior with starch. Along one flat face lies the embryo, a small but complete plant in miniature.',
        'A single layer of living cells — the aleurone — lines the inside of the pericarp. It looks unremarkable but it does the chemistry of germination, releasing the enzymes that unlock the starch.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The endosperm makes up 80–85% of kernel weight. It is triploid, formed from a second fertilisation event unique to flowering plants, and it is dead at maturity — a purpose-built pantry rather than a living organ.',
        'Hard vitreous starch sits around the outside and soft floury starch at the centre. The proportion of each is what separates flint, flour, dent and popcorn types.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The embryo holds the plumule, the radicle, and the scutellum. The scutellum is the interesting one: it is the cotyledon, but it never becomes a leaf. It stays inside the kernel and works as a digestive and transfer organ, secreting amylases into the endosperm and shipping the resulting sugars to the growing tissues.',
      ],
      points: [
        'Plumule — shoot apex plus the first leaves, sheathed by the coleoptile',
        'Radicle — first root, protected by the coleorhiza',
        'Scutellum — cotyledon acting as an enzyme factory and nutrient bridge',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Germination begins with imbibition: water enters, mostly through the tip cap, and the kernel swells. Living cells rehydrate, respiration climbs, and the aleurone releases gibberellin-triggered amylases into the endosperm.',
        'The radicle emerges first, then the coleoptile pushes upward. Maize germination is hypogeal — the kernel stays below ground and is never lifted into the light.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Maize is a C4 plant, using a carbon-concentrating pathway that makes it exceptionally efficient in warm, bright conditions. It wants soil above 10°C at sowing, 500–800 mm of water across the season, and generous nitrogen.',
        'Because it is wind-pollinated and monoecious, with tassels above and silks below, it hybridises readily — the foundation of the hybrid seed industry that began with maize in the 1930s.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Only a modest share of the global maize harvest is eaten directly by people. Most becomes animal feed, and a large fraction of the remainder becomes starch, sweeteners, oil and ethanol. That breadth is exactly why maize price shocks propagate so widely through food systems.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Every kernel on a cob is a separate fruit, pollinated by its own individual silk.',
        'Popcorn pops because a hard pericarp holds moisture in the starch until it flashes to steam at around 180°C.',
        'Sweetcorn is a mutant that cannot convert sugar to starch efficiently — a defect selected for flavour.',
        'Maize gave us the first evidence of transposons, work that won Barbara McClintock a Nobel Prize.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'Which tissue stores most of the food reserve in maize?',
      options: ['Endosperm', 'Cotyledons', 'Pericarp', 'Scutellum'],
      answer: 0,
      explanation:
        'The endosperm is about 80% of kernel weight and is almost entirely starch. In maize the cotyledon does not store food — it digests and transfers it.',
    },
    {
      prompt: 'What is the function of the scutellum?',
      options: [
        'It protects the seed from insects',
        'It digests the endosperm and transfers nutrients to the embryo',
        'It becomes the first green leaf',
        'It anchors the seedling in the soil',
      ],
      answer: 1,
      explanation:
        'The scutellum is maize’s single cotyledon, modified into a digestive and transfer organ. It secretes enzymes into the endosperm and passes sugars to the embryo.',
    },
    {
      prompt: 'Maize is classified as which of the following?',
      options: ['Dicot legume', 'Monocot cereal', 'Dicot oilseed', 'Monocot legume'],
      answer: 1,
      explanation:
        'Maize is a monocot — one cotyledon — in the grass family Poaceae, making it a cereal rather than a legume or oilseed.',
    },
    {
      prompt: 'Which structure emerges first during germination?',
      options: ['Plumule', 'Coleoptile', 'Radicle', 'First leaf'],
      answer: 2,
      explanation:
        'The radicle emerges first. Securing water and anchorage has to come before the shoot commits energy to reaching the light.',
    },
    {
      prompt: 'Why is the outer layer of a maize kernel called a pericarp rather than a seed coat?',
      options: [
        'Because it is waxy rather than fibrous',
        'Because the kernel is a fruit, so the layer is fruit wall fused to the seed',
        'Because it forms after germination begins',
        'Because it is made of dead cells',
      ],
      answer: 1,
      explanation:
        'A maize kernel is a caryopsis — a one-seeded fruit. What looks like a seed coat is actually the fruit wall, fused to the true seed coat beneath.',
    },
  ],

  searchTerms: [
    'corn', 'kernel', 'caryopsis', 'endosperm', 'scutellum', 'pericarp', 'coleoptile',
    'aleurone', 'dent', 'flint', 'popcorn', 'monocot', 'cereal', 'starch', 'C4', 'teosinte',
  ],
};
