import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'cotton' as const;

export const cotton: Seed = {
  id,
  commonName: 'Cotton',
  scientificName: 'Gossypium hirsutum',
  family: 'Malvaceae',
  category: 'Fibre and oilseed',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'Cotton is the only major crop harvested for cells growing on the seed itself. Each lint fibre is a single elongated epidermal cell of the seed coat, up to 3 cm long.',
    'Beneath the fuzzy coat, two folded cotyledons store oil and protein. The seed is a genuine dual-purpose crop: fibre from its surface, oil and meal from its interior.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Dicot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Cotyledons (oil)' },
    { icon: 'germination', label: 'Germination', value: '5–10 days' },
    { icon: 'importance', label: 'Importance', value: 'Fibre crop' },
  ],

  lengthMm: 9,

  material: {
    roughness: [0.62, 0.96],
    specular: 0.12,
    sheen: 0.55,
    sheenColor: '#fffaf2',
    translucency: 0.16,
    subsurfaceColor: '#cdbfa6',
    fresnel: 0.14,
    microVariation: 0.42,
    microScale: 62,
    fuzz: 0.85,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Seed',
      caption: 'External morphology — the linter-covered seed coat.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.3, pitch: 0.14, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'linters',
          title: 'Linters',
          subtitle: 'Short residual fibres',
          tissue: 'surface',
          position: [0.1, 0.7, 0.25],
          detail:
            'The fuzz left after ginning removes the long lint. Linters are almost pure cellulose and are delinted for use in paper, cellulose film, and historically in smokeless powder.',
          side: 'right',
          order: 0,
        },
        {
          id: 'seed-coat',
          title: 'Seed coat',
          subtitle: 'Fibre-bearing epidermis',
          tissue: 'coat',
          position: [-0.14, 0.45, 0.25],
          detail:
            'Every cotton fibre is one epidermal cell of this coat, elongated to 2.5–3 cm in about sixteen days — a length-to-width ratio of one to three thousand to one. No other crop is harvested for individual cells this way.',
          side: 'left',
          order: 0,
        },
        {
          id: 'chalaza',
          title: 'Chalazal end',
          subtitle: 'Vascular pole',
          tissue: 'surface',
          position: [0, 0.94, 0.13],
          detail:
            'The broad end where vascular tissue entered the ovule. Fibre initiation begins here and spreads toward the opposite pole over the days after flowering.',
          side: 'right',
          order: 1,
        },
        {
          id: 'micropylar',
          title: 'Micropylar end',
          subtitle: 'Water entry pole',
          tissue: 'surface',
          position: [0, 0.06, 0.15],
          detail:
            'The pointed end carrying the micropyle. Water enters here, and the radicle emerges through the same pole a few days later.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'section',
      label: 'Longitudinal Section',
      caption: 'Internal anatomy — folded cotyledons and embryonic axis.',
      file: model(id, 'section'),
      thumbnail: viewThumb(id, 'section'),
      framing: { yaw: 0, pitch: 0.04, zoom: 0.96, targetY: 0.5 },
      hotspots: [
        {
          id: 'seed-coat-section',
          title: 'Seed coat',
          subtitle: 'Testa (Protective layer)',
          tissue: 'coat',
          position: [0.215, 0.52, 0.07],
          detail:
            'A hard, dark, lignified coat. It is genuinely water-resistant, which is why cotton seed is often acid-delinted before planting to get water in reliably.',
          side: 'right',
          order: 0,
        },
        {
          id: 'cotyledon',
          title: 'Cotyledon',
          subtitle: 'Storage tissue (Oil and protein)',
          tissue: 'storage',
          position: [-0.14, 0.58, 0.11],
          detail:
            'Two cotyledons, tightly folded to fit the seed cavity — an origami arrangement quite unlike the flat halves of a bean. They hold roughly 20% oil and 20% protein.',
          side: 'left',
          order: 0,
        },
        {
          id: 'embryo-axis',
          title: 'Embryonic axis',
          subtitle: 'Plumule and hypocotyl',
          tissue: 'embryo',
          position: [0, 0.45, 0.1],
          detail:
            'The axis runs the length of the seed between the folded cotyledons. Its plumule sits at the chalazal end and the radicle points to the micropylar end.',
          side: 'right',
          order: 1,
        },
        {
          id: 'gossypol',
          title: 'Pigment glands',
          subtitle: 'Gossypol stores',
          tissue: 'storage',
          position: [0.1, 0.3, 0.1],
          detail:
            'Dark glands scattered through the cotyledons hold gossypol, a terpenoid that defends the seed against insects. It is toxic to monogastric animals, so cottonseed meal goes mainly to ruminants.',
          side: 'right',
          order: 2,
        },
        {
          id: 'radicle',
          title: 'Radicle',
          subtitle: 'Embryonic root',
          tissue: 'embryo',
          position: [-0.005, 0.16, 0.1],
          detail:
            'The first root, aimed at the micropylar end. It becomes a taproot that can reach well over a metre, supporting cotton’s reputation as a drought-hardy crop.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Seed',
      caption: 'Biological development — cotyledons unfolding, taproot forming.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.14, pitch: 0.1, zoom: 0.94, targetY: 0.48 },
      hotspots: [
        {
          id: 'cotyledons-out',
          title: 'Unfolding cotyledons',
          subtitle: 'First photosynthetic organs',
          tissue: 'growth',
          position: [-0.02, 0.88, 0.06],
          detail:
            'The cotyledons pull free of the coat and unfold from their packed state into broad green blades. They carry the seedling until the first true leaves expand.',
          side: 'right',
          order: 0,
        },
        {
          id: 'coat-split',
          title: 'Splitting seed coat',
          subtitle: 'Hard coat shed',
          tissue: 'coat',
          position: [-0.08, 0.52, 0.12],
          detail:
            'The lignified coat splits at the micropylar end and is pushed off. A coat that fails to split — common in cold, dry soil — traps the seedling and kills it.',
          side: 'left',
          order: 0,
        },
        {
          id: 'hypocotyl',
          title: 'Hypocotyl',
          subtitle: 'Lifting stem',
          tissue: 'growth',
          position: [-0.06, 0.3, 0.07],
          detail:
            'The hypocotyl arches upward, lifting the cotyledons in epigeal fashion. Cotton needs warm soil — above about 18°C — for this stage to complete reliably.',
          side: 'right',
          order: 1,
        },
        {
          id: 'taproot',
          title: 'Taproot',
          subtitle: 'Deep primary root',
          tissue: 'growth',
          position: [-0.06, 0.1, 0.06],
          detail:
            'A vigorous taproot that descends quickly, often faster than the shoot rises. This early investment underground is what gives cotton its drought resilience later.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'Cotton is a dicot seed from the mallow family (Malvaceae), grown for both fibre and oil.',
    chips: ['Dicot', 'Malvaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'Two tightly folded cotyledons store oil and protein; there is no endosperm at maturity.',
    chips: ['Oil and protein'],
    illustration: img(id, 'storage'),
    illustrationSrcSet: imgSet(id, 'storage'),
  },

  embryoParts: {
    body: 'The embryo contains four key parts.',
    chips: ['Two cotyledons'],
    parts: ['Plumule (shoot)', 'Cotyledons (folded storage)', 'Hypocotyl (stem)', 'Radicle (root)'],
    illustration: img(id, 'hero'),
    illustrationSrcSet: imgSet(id, 'hero'),
  },

  germination: {
    body: 'Under the right conditions, the seed germinates and grows.',
    chips: ['5–10 days', 'Epigeal'],
    video: {
      id: 'GSgV-qzh8ss',
      title: 'Sprouting Cotton Plant Time Lapse',
      channel: 'Learjet15',
    },
    stages: [
      { label: 'Water uptake', detail: 'Water enters at the micropylar end of the hard coat.' },
      { label: 'Radicle emerges', detail: 'The root breaks the coat and drives down as a taproot.' },
      { label: 'Cotyledons unfold', detail: 'The hypocotyl lifts and the cotyledons open and green.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Cotton is grown across warm subtropical and semi-arid regions on every inhabited continent.',
    chips: [],
    climate: 'Thrives in 21–35°C',
    rainfall: 'Low rainfall with irrigation',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Cotton supplies the world’s leading natural textile fibre plus oil and livestock meal.',
    chips: ['Leading natural fibre'],
    categories: [
      { icon: 'fibre', label: 'Fibre' },
      { icon: 'oil', label: 'Oil' },
      { icon: 'feed', label: 'Meal' },
      { icon: 'industrial', label: 'Cellulose' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'Cotton was domesticated independently at least four times — twice in the Americas and twice in the Old World. Upland cotton, Gossypium hirsutum, now accounts for the overwhelming majority of world production.',
        'It is the only major crop whose primary product is individual plant cells: each lint fibre is one seed-coat cell, grown enormously long.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Cotton is a dicotyledon in Malvaceae, the mallow family, alongside okra and hibiscus. The fruit is a capsule — the boll — which splits open at maturity to expose the fibre-covered seeds.',
      ],
      points: [
        'Family: Malvaceae (mallows)',
        'Fruit type: a capsule (boll) that dehisces when ripe',
        'Upland cotton is tetraploid, from an ancient hybridisation of Old and New World species',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'The seed is pear-shaped with a hard, dark coat. Long lint fibres are ginned off; the short fuzz that remains is the linters.',
        'Inside, two cotyledons are folded compactly around the embryonic axis, filling the cavity with no endosperm left.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The cotyledons hold about 20% oil and 20% protein. Cottonseed oil was one of the first industrially refined vegetable oils, and the meal left over is a useful protein feed.',
        'Both are constrained by gossypol, a defensive terpenoid stored in dark glands. It is toxic to pigs and poultry, so the meal goes mainly to cattle.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The embryonic axis lies along the seed’s length with the plumule at the broad chalazal end and the radicle at the pointed micropylar end. Unfolding the cotyledons at germination is a mechanically demanding operation, which is one reason cotton needs warm soil to establish.',
      ],
      points: [
        'Cotyledons — folded oil and protein store, then the first green leaves',
        'Hypocotyl — arches to lift the cotyledons above ground',
        'Radicle — becomes a deep taproot',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'The hard coat resists water, so planting seed is usually acid-delinted to remove the linters and improve imbibition. Water enters at the micropylar end and the radicle follows it out.',
        'Germination is epigeal. Cold or crusted soil frequently prevents the coat from splitting cleanly, and the seedling dies still trapped inside.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Cotton is a perennial shrub grown as an annual. It demands a long, hot, frost-free season, and much of the world crop is irrigated — cotton’s water footprint is a persistent environmental concern.',
        'Fibre quality is measured by staple length, strength, micronaire and uniformity, and all four are set during the weeks of fibre elongation and thickening after flowering.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Cotton is the world’s most important natural textile fibre and supports tens of millions of smallholder farmers. Each harvested kilogram of lint comes with roughly 1.5 kg of seed, so oil and meal are substantial co-products rather than waste.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'A cotton fibre is a single cell 2.5–3 cm long — a length-to-width ratio of one to three thousand to one.',
        'Fibre development starts at the chalazal end on the day the flower opens.',
        'Gossypol makes cottonseed meal unsuitable for pigs and poultry but acceptable for cattle.',
        'Linters were once a key raw material for smokeless gunpowder and photographic film.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'What exactly is a cotton fibre?',
      options: [
        'A bundle of vascular tissue from the boll',
        'A single elongated epidermal cell of the seed coat',
        'A hair from the flower petal',
        'A modified root hair',
      ],
      answer: 1,
      explanation:
        'Each lint fibre is one epidermal cell of the seed coat, elongated to 2.5–3 cm. No other major crop is harvested for individual cells.',
    },
    {
      prompt: 'Where does cotton store its food reserve?',
      options: [
        'In the endosperm',
        'In the seed coat',
        'In two folded cotyledons',
        'In the linters',
      ],
      answer: 2,
      explanation:
        'The reserve — roughly 20% oil and 20% protein — sits in two tightly folded cotyledons. There is no endosperm at maturity.',
    },
    {
      prompt: 'Why is cottonseed meal fed mainly to cattle rather than pigs or poultry?',
      options: [
        'Its protein is too low for monogastrics',
        'It contains gossypol, which is toxic to monogastric animals',
        'It is too fibrous to digest',
        'It spoils too quickly',
      ],
      answer: 1,
      explanation:
        'Gossypol, stored in pigment glands in the cotyledons, is toxic to pigs and poultry. Ruminants can tolerate it.',
    },
    {
      prompt: 'What are linters?',
      options: [
        'The long fibres spun into thread',
        'The short fuzz remaining on the seed after ginning',
        'The seed coat itself',
        'Waste from oil pressing',
      ],
      answer: 1,
      explanation:
        'Linters are the short residual fibres left after ginning removes the long lint. They are nearly pure cellulose.',
    },
    {
      prompt: 'Why is cotton planting seed often acid-delinted?',
      options: [
        'To sterilise it',
        'To remove linters and let water reach the hard coat reliably',
        'To soften the cotyledons',
        'To remove gossypol',
      ],
      answer: 1,
      explanation:
        'The hard coat plus a mat of linters makes imbibition unreliable. Delinting improves water uptake and gives more even germination.',
    },
  ],

  searchTerms: [
    'lint', 'linters', 'fibre', 'fiber', 'seed coat', 'cotyledon', 'gossypol', 'boll',
    'ginning', 'epigeal', 'dicot', 'malvaceae', 'gossypium', 'textile', 'cottonseed oil', 'upland',
  ],
};
