import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'sunflower' as const;

export const sunflower: Seed = {
  id,
  commonName: 'Sunflower',
  scientificName: 'Helianthus annuus',
  family: 'Asteraceae',
  category: 'Oilseed',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'The sunflower "seed" is really an achene — a dry one-seeded fruit whose striped hull is fruit wall, not seed coat. Inside sits the true seed, the kernel.',
    'Its two cotyledons store energy as oil rather than starch, packing far more calories per gram than a cereal grain and making sunflower one of the world’s major vegetable-oil crops.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Dicot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Cotyledons (oil)' },
    { icon: 'germination', label: 'Germination', value: '7–10 days' },
    { icon: 'importance', label: 'Importance', value: 'Oil crop' },
  ],

  lengthMm: 12,

  material: {
    roughness: [0.52, 0.88],
    specular: 0.2,
    sheen: 0.05,
    sheenColor: '#e8e0d2',
    translucency: 0.1,
    subsurfaceColor: '#6b5c48',
    fresnel: 0.18,
    microVariation: 0.32,
    microScale: 46,
    fuzz: 0.1,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Achene',
      caption: 'External morphology — the striped pericarp hull.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.3, pitch: 0.14, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'apex',
          title: 'Apex',
          subtitle: 'Former floret attachment',
          tissue: 'surface',
          position: [0, 0.94, 0.09],
          detail:
            'The narrow tip where the flower parts were attached. Each seed in a sunflower head is the fruit of one individual floret — a single head can carry more than a thousand.',
          side: 'right',
          order: 0,
        },
        {
          id: 'pericarp',
          title: 'Pericarp',
          subtitle: 'Hull (Fruit wall)',
          tissue: 'coat',
          position: [0.1, 0.65, 0.19],
          detail:
            'The dry, fibrous, striped hull. It is fruit wall rather than seed coat, and it is not fused to the kernel — which is precisely why sunflower seeds can be shelled cleanly by hand or machine.',
          side: 'right',
          order: 1,
        },
        {
          id: 'ridges',
          title: 'Ridges',
          subtitle: 'Longitudinal ribbing',
          tissue: 'surface',
          position: [-0.12, 0.45, 0.19],
          detail:
            'Pale ribs against a dark ground give the hull its stripes. Confection varieties grown for snacking are boldly striped and large; oilseed varieties are smaller, thinner-hulled and almost black.',
          side: 'left',
          order: 0,
        },
        {
          id: 'base',
          title: 'Base',
          subtitle: 'Attachment scar',
          tissue: 'surface',
          position: [0, 0.05, 0.13],
          detail:
            'The blunt end that sat in the receptacle of the flower head. The embryo’s radicle points toward this end, ready to emerge downward.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'section',
      label: 'Longitudinal Section',
      caption: 'Internal anatomy — oil-rich cotyledons inside the hull.',
      file: model(id, 'section'),
      thumbnail: viewThumb(id, 'section'),
      framing: { yaw: 0, pitch: 0.04, zoom: 0.95, targetY: 0.5 },
      hotspots: [
        {
          id: 'pericarp-section',
          title: 'Pericarp',
          subtitle: 'Hull (Protective layer)',
          tissue: 'coat',
          position: [0.175, 0.62, 0.06],
          detail:
            'In section the hull is clearly separate from the kernel, with an air gap between them. That gap is why sunflower seeds rattle, and why hulling is mechanically simple.',
          side: 'right',
          order: 0,
        },
        {
          id: 'cotyledon',
          title: 'Cotyledon',
          subtitle: 'Storage tissue (Oil bodies)',
          tissue: 'storage',
          position: [-0.11, 0.62, 0.1],
          detail:
            'Two cotyledons filling the kernel, their cells crowded with oleosomes — droplets of triglyceride oil. Oilseed sunflower kernels run around 45–50% oil by weight.',
          side: 'left',
          order: 0,
        },
        {
          id: 'oil-bodies',
          title: 'Oil bodies',
          subtitle: 'Lipid reserve',
          tissue: 'storage',
          position: [0.09, 0.45, 0.1],
          detail:
            'Oil stores about twice the energy per gram of starch, so an oilseed can pack more fuel into the same volume. The cost is that mobilising it requires a more elaborate biochemical pathway than digesting starch.',
          side: 'right',
          order: 1,
        },
        {
          id: 'plumule',
          title: 'Plumule',
          subtitle: 'Embryonic shoot',
          tissue: 'embryo',
          position: [0.01, 0.36, 0.09],
          detail:
            'A small shoot apex tucked between the cotyledon bases. It stays minimal until germination, when the cotyledons themselves take on the first photosynthetic work.',
          side: 'right',
          order: 2,
        },
        {
          id: 'radicle',
          title: 'Radicle',
          subtitle: 'Embryonic root',
          tissue: 'embryo',
          position: [-0.02, 0.18, 0.09],
          detail:
            'The first root, aimed at the blunt base of the achene. It becomes a deep taproot — sunflower can draw water from well below the reach of most annual crops.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Seed',
      caption: 'Biological development — hull split and cotyledons emerging.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.14, pitch: 0.1, zoom: 0.94, targetY: 0.48 },
      hotspots: [
        {
          id: 'cotyledons-out',
          title: 'Emerging cotyledons',
          subtitle: 'First photosynthetic organs',
          tissue: 'growth',
          position: [0.06, 0.86, 0.06],
          detail:
            'The cotyledons are pulled free of the hull and unfold into a pair of thick green leaves. They photosynthesise for the seedling’s first week or two while their oil reserve is consumed.',
          side: 'right',
          order: 0,
        },
        {
          id: 'hull-split',
          title: 'Splitting hull',
          subtitle: 'Pericarp shed',
          tissue: 'coat',
          position: [-0.1, 0.52, 0.12],
          detail:
            'The hull splits along its seams and is left behind, often still clinging to a cotyledon tip for a day or two before it drops.',
          side: 'left',
          order: 0,
        },
        {
          id: 'hypocotyl',
          title: 'Hypocotyl',
          subtitle: 'Lifting stem',
          tissue: 'growth',
          position: [0, 0.35, 0.06],
          detail:
            'The hypocotyl straightens and pushes the cotyledons up — epigeal germination, as in beans. Sunflower hypocotyls are strong enough to break through fairly crusted soil.',
          side: 'right',
          order: 1,
        },
        {
          id: 'taproot',
          title: 'Taproot',
          subtitle: 'Deep primary root',
          tissue: 'growth',
          position: [0, 0.12, 0.06],
          detail:
            'The radicle drives downward fast. A mature sunflower taproot can reach two metres, giving the crop notable drought tolerance late in the season.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'Sunflower is a dicot oilseed from the daisy family (Asteraceae); the "seed" is botanically an achene.',
    chips: ['Dicot', 'Asteraceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'Two cotyledons store energy as oil droplets rather than starch, giving a far denser energy reserve.',
    chips: ['Oil reserve'],
    illustration: img(id, 'storage'),
    illustrationSrcSet: imgSet(id, 'storage'),
  },

  embryoParts: {
    body: 'The embryo contains four key parts.',
    chips: ['Two cotyledons'],
    parts: ['Plumule (shoot)', 'Cotyledons (oil storage)', 'Hypocotyl (stem)', 'Radicle (root)'],
    illustration: img(id, 'hero'),
    illustrationSrcSet: imgSet(id, 'hero'),
  },

  germination: {
    body: 'Under the right conditions, the seed germinates and grows.',
    chips: ['7–10 days', 'Epigeal'],
    video: {
      id: 'XCALH96JxFI',
      title: 'Sunflower Seeds Germination & Growth Time lapse - Soil cross section',
      channel: 'goInside Timelapse',
    },
    stages: [
      { label: 'Water uptake', detail: 'Water passes through the hull and the kernel swells.' },
      { label: 'Radicle emerges', detail: 'The root breaks the hull at the base and drives down.' },
      { label: 'Cotyledons rise', detail: 'The hypocotyl lifts the cotyledons and they turn green.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Sunflower is grown across temperate and semi-arid regions, notably the Black Sea belt.',
    chips: [],
    climate: 'Thrives in 18–28°C',
    rainfall: 'Low to moderate rainfall',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Sunflower supplies cooking oil, snack kernels, birdseed and high-protein meal.',
    chips: ['Major oil crop'],
    categories: [
      { icon: 'oil', label: 'Oil' },
      { icon: 'food', label: 'Snack' },
      { icon: 'feed', label: 'Meal' },
      { icon: 'industrial', label: 'Biodiesel' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'Sunflower was domesticated in eastern North America around 4,000 years ago, then transformed into an oil crop by Russian breeders in the 19th century who roughly doubled the seed’s oil content.',
        'It is the clearest teaching example of an achene: what everyone calls the seed is a fruit, and the seed is the kernel inside it.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Sunflower belongs to Asteraceae. What looks like one flower is a composite head of hundreds of individual florets — each fertile floret producing one achene.',
      ],
      points: [
        'Family: Asteraceae (composites)',
        'Fruit type: achene — dry, one-seeded, hull not fused to the seed',
        'Embryo: dicotyledonous, oil-storing cotyledons',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'The striped hull is pericarp. Inside, separated by an air gap, is the kernel: a thin true seed coat wrapped around two cotyledons and the embryonic axis.',
        'That air gap is the practical difference between sunflower and a cereal grain. In wheat the outer layer is fused to the seed and cannot be cleanly removed; in sunflower it shells off.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The cotyledons store triglycerides in oleosomes rather than starch in granules. Oil carries roughly twice the energy per gram, so the same volume of tissue holds far more fuel.',
        'Modern high-oleic varieties shift the fatty-acid profile toward oleic acid, giving an oil that resists oxidation at frying temperatures.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The embryo fills the kernel almost entirely, with only a vestigial endosperm remaining. Its plumule is small because the cotyledons themselves do the early photosynthesis after emergence.',
      ],
      points: [
        'Cotyledons — oil store, then the first green leaves',
        'Hypocotyl — lifts the cotyledons into the light',
        'Radicle — becomes a deep, drought-buffering taproot',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Mobilising oil is chemically harder than mobilising starch. The seedling converts fatty acids to sugars via the glyoxylate cycle in specialised organelles — a pathway animals lack entirely.',
        'Germination is epigeal: the hypocotyl straightens and lifts the cotyledons clear of the soil, where they green up and photosynthesise.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Sunflower suits regions too dry for maize. Its deep taproot reaches subsoil moisture, and the crop tolerates heat well, though it needs a long enough season to fill seed.',
        'Young heads track the sun through the day. Once flowering finishes they stop moving and settle facing east, which reduces heat stress on the developing seeds.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Sunflower is one of the four leading vegetable-oil crops. The residual meal after crushing is a valuable high-protein animal feed, so almost none of the harvested weight is wasted.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Florets in a sunflower head are arranged in interlocking spirals whose counts are Fibonacci numbers.',
        'Mature heads face east rather than continuing to track the sun.',
        'Seedlings convert stored oil into sugar via the glyoxylate cycle — a pathway humans do not have.',
        'Russian breeding in the 1800s roughly doubled sunflower oil content, creating the modern oilseed crop.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'The striped hull of a sunflower seed is botanically:',
      options: ['A seed coat (testa)', 'A fruit wall (pericarp)', 'A fused bract', 'An aleurone layer'],
      answer: 1,
      explanation:
        'A sunflower seed is an achene — a one-seeded fruit. The hull is pericarp, and unlike a cereal it is not fused to the seed inside.',
    },
    {
      prompt: 'How does a sunflower store its food reserve?',
      options: [
        'As starch in the endosperm',
        'As protein in the testa',
        'As oil in the cotyledons',
        'As sugar in the hypocotyl',
      ],
      answer: 2,
      explanation:
        'The two cotyledons are packed with oil bodies. Oilseed varieties reach 45–50% oil by kernel weight.',
    },
    {
      prompt: 'Why can sunflower seeds be shelled cleanly while wheat grains cannot?',
      options: [
        'The sunflower hull is thinner',
        'The hull is separate from the seed, with an air gap between them',
        'Sunflower hulls dissolve in water',
        'Wheat has no outer layer',
      ],
      answer: 1,
      explanation:
        'In sunflower the pericarp is unfused and separated by an air gap. In wheat the outer layers are fused to the seed and can only be abraded away.',
    },
    {
      prompt: 'What metabolic pathway lets a sunflower seedling turn stored oil into sugar?',
      options: ['Calvin cycle', 'Glyoxylate cycle', 'Krebs cycle alone', 'Photorespiration'],
      answer: 1,
      explanation:
        'The glyoxylate cycle converts fatty acids into carbohydrate. Plants and some microbes have it; animals do not.',
    },
    {
      prompt: 'What gives sunflower its late-season drought tolerance?',
      options: [
        'Waxy leaves',
        'A deep taproot reaching subsoil moisture',
        'Its ability to close stomata permanently',
        'Oil in the seed',
      ],
      answer: 1,
      explanation:
        'The radicle becomes a taproot that can reach around two metres, drawing water from below the rooting depth of most annuals.',
    },
  ],

  searchTerms: [
    'achene', 'hull', 'pericarp', 'kernel', 'cotyledon', 'oil', 'oleosome', 'oilseed',
    'dicot', 'asteraceae', 'helianthus', 'high oleic', 'taproot', 'glyoxylate', 'confection',
  ],
};
