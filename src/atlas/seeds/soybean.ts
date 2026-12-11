import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'soybean' as const;

export const soybean: Seed = {
  id,
  commonName: 'Soybean',
  scientificName: 'Glycine max',
  family: 'Fabaceae',
  category: 'Oilseed legume',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'The soybean is a dicot legume that is unusual in storing both protein and oil in quantity — roughly 40% protein and 20% oil, a combination no other major crop matches.',
    'Two pale cotyledons hold that reserve inside a firm testa marked by a prominent hilum. Germination is epigeal, lifting the cotyledons into the light.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Dicot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Cotyledons' },
    { icon: 'germination', label: 'Germination', value: '5–10 days' },
    { icon: 'importance', label: 'Importance', value: 'Protein and oil' },
  ],

  lengthMm: 7,

  material: {
    roughness: [0.34, 0.62],
    specular: 0.36,
    sheen: 0.16,
    sheenColor: '#fff3d4',
    translucency: 0.26,
    subsurfaceColor: '#e0c483',
    fresnel: 0.26,
    microVariation: 0.14,
    microScale: 30,
    fuzz: 0.04,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Seed',
      caption: 'External morphology — testa, hilum and micropyle.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.24, pitch: 0.12, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'testa',
          title: 'Testa',
          subtitle: 'Seed coat (Protective layer)',
          tissue: 'coat',
          position: [0.26, 0.74, 0.32],
          detail:
            'A firm coat, usually straw-yellow in commodity varieties. Its strength matters commercially: cracked coats let moisture and fungi in, and downgrade a seed lot for planting.',
          side: 'right',
          order: 0,
        },
        {
          id: 'hilum',
          title: 'Hilum',
          subtitle: 'Attachment scar',
          tissue: 'surface',
          position: [-0.1, 0.52, 0.43],
          detail:
            'A conspicuous oval scar, often much darker than the coat around it. Hilum colour is a stable varietal character, so graders use it to identify and separate soybean varieties.',
          side: 'left',
          order: 0,
        },
        {
          id: 'micropyle',
          title: 'Micropyle',
          subtitle: 'Water entry pore',
          tissue: 'surface',
          position: [0.09, 0.5, 0.43],
          detail:
            'A tiny pore at one end of the hilum. It is the principal route for water entry, and the reason imbibition begins on the hilum side of the seed.',
          side: 'right',
          order: 1,
        },
        {
          id: 'cuticle',
          title: 'Cuticle',
          subtitle: 'Waxy surface layer',
          tissue: 'surface',
          position: [-0.28, 0.28, 0.34],
          detail:
            'A thin wax layer moderating water uptake. Too little and the seed imbibes so fast the cotyledons rupture; too much and germination is delayed.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'section',
      label: 'Longitudinal Section',
      caption: 'Internal anatomy — twin cotyledons and embryonic axis.',
      file: model(id, 'section'),
      thumbnail: viewThumb(id, 'section'),
      framing: { yaw: 0, pitch: 0.04, zoom: 0.99, targetY: 0.44 },
      hotspots: [
        {
          id: 'cotyledon',
          title: 'Cotyledon',
          subtitle: 'Storage tissue (Protein and oil)',
          tissue: 'storage',
          position: [-0.24, 0.45, 0.14],
          detail:
            'Two cotyledons holding both protein bodies and oil bodies together. That dual reserve is what makes soybean simultaneously the world’s leading protein meal and a top-four vegetable oil.',
          side: 'left',
          order: 0,
        },
        {
          id: 'testa-section',
          title: 'Testa',
          subtitle: 'Seed coat (Protective layer)',
          tissue: 'coat',
          position: [0.455, 0.45, 0.08],
          detail:
            'In section the coat appears as a thin, tough rind. Beneath it a crushed remnant of endosperm survives as a papery film — all that is left of a tissue fully absorbed during development.',
          side: 'right',
          order: 0,
        },
        {
          id: 'hilum-section',
          title: 'Hilum',
          subtitle: 'Vascular attachment',
          tissue: 'surface',
          position: [0.45, 0.66, 0.08],
          detail:
            'The vascular trace where nutrients were delivered from the pod. Every gram of protein and oil in the cotyledons arrived through this single connection.',
          side: 'right',
          order: 1,
        },
        {
          id: 'plumule',
          title: 'Plumule',
          subtitle: 'Embryonic shoot',
          tissue: 'embryo',
          position: [0, 0.73, 0.11],
          detail:
            'The shoot apex with its first leaf primordia, held between the cotyledon bases. It expands rapidly after emergence into the first pair of true leaves.',
          side: 'right',
          order: 2,
        },
        {
          id: 'radicle',
          title: 'Radicle and hypocotyl',
          subtitle: 'Embryonic root and stem',
          tissue: 'embryo',
          position: [-0.03, 0.28, 0.11],
          detail:
            'The root–stem axis. The hypocotyl portion elongates on germination and lifts the cotyledons above ground; the radicle becomes the taproot that will carry nitrogen-fixing nodules.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Seed',
      caption: 'Biological development — cotyledons raised, first leaves opening.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.18, pitch: 0.14, zoom: 0.94, targetY: 0.4 },
      hotspots: [
        {
          id: 'first-leaves',
          title: 'First true leaves',
          subtitle: 'Unifoliate pair',
          tissue: 'growth',
          position: [0.4, 0.46, 0.08],
          detail:
            'Soybean opens with a single pair of simple unifoliate leaves. Only the leaves after them take the familiar trifoliate form.',
          side: 'right',
          order: 0,
        },
        {
          id: 'hypocotyl',
          title: 'Hypocotyl',
          subtitle: 'Lifting stem',
          tissue: 'growth',
          position: [0.13, 0.25, 0.1],
          detail:
            'The hypocotyl arches and straightens to raise the cotyledons. Soybean has less pushing force than maize, so it emerges poorly from crusted or deeply compacted soil.',
          side: 'right',
          order: 1,
        },
        {
          id: 'cotyledons-up',
          title: 'Cotyledons',
          subtitle: 'Reserve lifted above ground',
          tissue: 'storage',
          position: [-0.14, 0.34, 0.16],
          detail:
            'Epigeal germination brings the cotyledons into the light, where they green up and photosynthesise while their protein and oil are consumed. Lose them early and the seedling rarely recovers.',
          side: 'left',
          order: 0,
        },
        {
          id: 'primary-root',
          title: 'Primary root',
          subtitle: 'Taproot and laterals',
          tissue: 'growth',
          position: [-0.3, 0.06, 0.1],
          detail:
            'A taproot with lateral branches. Bradyrhizobium japonicum colonises these and forms nodules that can supply most of the crop’s nitrogen — which is why soybean is rarely fertilised with nitrogen.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'The soybean is a dicot legume seed from the pea family (Fabaceae).',
    chips: ['Dicot', 'Fabaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'Two cotyledons store protein and oil together — around 40% protein and 20% oil by weight.',
    chips: ['Protein and oil'],
    illustration: img(id, 'storage'),
    illustrationSrcSet: imgSet(id, 'storage'),
  },

  embryoParts: {
    body: 'The embryo contains four key parts.',
    chips: ['Two cotyledons'],
    parts: ['Plumule (shoot)', 'Cotyledons (storage)', 'Hypocotyl (stem)', 'Radicle (root)'],
    illustration: img(id, 'hero'),
    illustrationSrcSet: imgSet(id, 'hero'),
  },

  germination: {
    body: 'Under the right conditions, the seed germinates and grows.',
    chips: ['5–10 days', 'Epigeal'],
    video: {
      id: 'QMYsKWMm6yk',
      title: 'Time-lapse of germinating and growing soybeans at sunrise',
      channel: 'zygistudio',
    },
    stages: [
      { label: 'Water uptake', detail: 'Water enters at the micropyle and the seed roughly doubles in volume.' },
      { label: 'Radicle emerges', detail: 'The root breaks the testa and drives downward.' },
      { label: 'Cotyledons rise', detail: 'The hypocotyl lifts the cotyledons and they turn green.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Soybean is grown across the Americas and East Asia in warm temperate zones.',
    chips: [],
    climate: 'Thrives in 20–30°C',
    rainfall: 'Moderate to high rainfall',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Soybean is the world’s dominant protein meal and a leading vegetable oil.',
    chips: ['Nitrogen fixer'],
    categories: [
      { icon: 'protein', label: 'Protein' },
      { icon: 'oil', label: 'Oil' },
      { icon: 'feed', label: 'Feed' },
      { icon: 'biofuel', label: 'Biodiesel' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'Soybean was domesticated in northern China around 3,000 years ago and remained an East Asian crop until the 20th century. It is now grown at enormous scale in the Americas, largely to feed livestock.',
        'The seed is remarkable for storing large amounts of protein and oil at the same time — most crops specialise in one or the other.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Soybean is a dicotyledon in Fabaceae. It nodulates with Bradyrhizobium japonicum, a partnership so effective that soybean crops usually need no nitrogen fertiliser at all.',
      ],
      points: [
        'Family: Fabaceae (legumes)',
        'Fruit type: a hairy pod, typically holding two or three seeds',
        'Embryo: dicotyledonous, epigeal germination',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'The seed is roughly spherical with a prominent hilum. Inside, two cotyledons meet along a flat face with the embryonic axis in the groove between them.',
        'A crushed remnant of endosperm persists as a papery film beneath the testa — evidence of a tissue that existed early in development and was then absorbed.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The cotyledons hold protein bodies and oil bodies side by side: about 40% protein and 20% oil. Crushing separates the two, giving oil for food and industry and meal for animal feed.',
        'Soy protein is unusually complete for a plant source, with a better amino-acid balance than most legumes.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The embryonic axis runs between the cotyledons. Its hypocotyl elongates at germination, arching to lift the cotyledons out of the soil.',
      ],
      points: [
        'Plumule — shoot apex with leaf primordia',
        'Hypocotyl — arches and lifts the cotyledons above ground',
        'Radicle — taproot, host to nitrogen-fixing nodules',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Soybean imbibes quickly through the micropyle and roughly doubles in volume. Too-rapid uptake in cold, wet soil can rupture the cotyledons and kill the seed outright — a real cause of stand failure.',
        'Because germination is epigeal and depends on the cotyledons for early photosynthesis, losing them to pests or hail at the seedling stage is usually fatal.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Soybean is photoperiod-sensitive: flowering is triggered by shortening days, so varieties are bred into narrow latitude bands called maturity groups. Plant one far from its intended latitude and it flowers at the wrong time.',
        'Nodulation supplies most nitrogen needs, but phosphorus, potassium and effective inoculation still matter.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Soybean meal is the backbone of global animal feed, which makes soybean an indirect input to most of the world’s meat, eggs and dairy. Its expansion is also a major driver of land-use change in South America.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Soybean stores both protein and oil in bulk — unusual among major crops.',
        'Maturity groups exist because flowering is triggered by day length, tying varieties to narrow latitude bands.',
        'Nodules can supply the majority of the crop’s nitrogen, so nitrogen fertiliser is rarely applied.',
        'A crushed endosperm remnant survives as a thin film under the seed coat.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'What makes the soybean unusual among major crops?',
      options: [
        'It has no seed coat',
        'It stores large amounts of both protein and oil',
        'It stores food in the endosperm',
        'It germinates underwater',
      ],
      answer: 1,
      explanation:
        'Soybean is roughly 40% protein and 20% oil. Most crops specialise in starch, protein, or oil — not two of them at scale.',
    },
    {
      prompt: 'What is the hilum used for in soybean grading?',
      options: [
        'Measuring oil content',
        'Identifying varieties by its colour',
        'Testing germination rate',
        'Assessing protein quality',
      ],
      answer: 1,
      explanation:
        'Hilum colour is a stable varietal character, so it is used to identify and separate soybean varieties.',
    },
    {
      prompt: 'Why do soybean crops rarely need nitrogen fertiliser?',
      options: [
        'They need very little nitrogen',
        'Root nodules with Bradyrhizobium fix atmospheric nitrogen',
        'They absorb nitrogen through their leaves',
        'Their seed carries enough nitrogen for the season',
      ],
      answer: 1,
      explanation:
        'Bradyrhizobium japonicum nodules fix atmospheric nitrogen and can supply most of the crop’s requirement.',
    },
    {
      prompt: 'Why can losing the cotyledons kill a young soybean seedling?',
      options: [
        'They anchor the plant',
        'Germination is epigeal, so the cotyledons supply reserves and early photosynthesis',
        'They protect the roots',
        'They contain the shoot apex',
      ],
      answer: 1,
      explanation:
        'Epigeal germination lifts the cotyledons above ground where they both feed the seedling and photosynthesise. Losing them early is usually fatal.',
    },
    {
      prompt: 'Soybean maturity groups exist because the crop is sensitive to:',
      options: ['Soil pH', 'Day length', 'Rainfall timing', 'Soil temperature'],
      answer: 1,
      explanation:
        'Flowering is triggered by shortening days, so varieties are bred for narrow latitude bands — the maturity groups.',
    },
  ],

  searchTerms: [
    'soya', 'legume', 'cotyledon', 'testa', 'hilum', 'micropyle', 'hypocotyl', 'epigeal',
    'dicot', 'protein', 'oil', 'nitrogen fixation', 'bradyrhizobium', 'glycine', 'meal', 'tofu',
  ],
};
