import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'pea' as const;

export const pea: Seed = {
  id,
  commonName: 'Pea',
  scientificName: 'Pisum sativum',
  family: 'Fabaceae',
  category: 'Grain legume',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'The pea is a dicot legume whose food reserve is held in two large cotyledons. A thin testa wraps them, and the whole seed is close to spherical.',
    'Unlike the bean, the pea germinates hypogeally — the cotyledons stay underground and the epicotyl alone pushes up, which is why pea seedlings tolerate late frosts better.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Dicot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Cotyledons' },
    { icon: 'germination', label: 'Germination', value: '7–10 days' },
    { icon: 'importance', label: 'Importance', value: 'Protein and forage' },
  ],

  lengthMm: 7,

  material: {
    roughness: [0.18, 0.44],
    specular: 0.58,
    sheen: 0.4,
    sheenColor: '#f0ffd6',
    translucency: 0.48,
    subsurfaceColor: '#b6cf72',
    fresnel: 0.38,
    microVariation: 0.1,
    microScale: 28,
    fuzz: 0,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Seed',
      caption: 'External morphology — the smooth spherical testa.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.28, pitch: 0.13, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'testa',
          title: 'Testa',
          subtitle: 'Seed coat (Thin and smooth)',
          tissue: 'coat',
          position: [0.2, 0.7, 0.38],
          detail:
            'A thin, smooth seed coat — much less armoured than a bean’s. Peas therefore rehydrate quickly and need little or no soaking before cooking.',
          side: 'right',
          order: 0,
        },
        {
          id: 'cuticle',
          title: 'Waxy cuticle',
          subtitle: 'Surface bloom',
          tissue: 'surface',
          position: [0.26, 0.3, 0.32],
          detail:
            'A light wax bloom limits water loss from the developing seed. Its slight sheen is what makes a fresh pea look faintly glazed.',
          side: 'right',
          order: 1,
        },
        {
          id: 'hilum',
          title: 'Hilum',
          subtitle: 'Attachment scar',
          tissue: 'surface',
          position: [-0.05, 0.42, 0.45],
          detail:
            'The pale scar marking where the seed joined the pod. In garden peas it appears as a small oval dimple, sometimes with a faint ridge running away from it.',
          side: 'left',
          order: 0,
        },
        {
          id: 'wrinkle',
          title: 'Surface form',
          subtitle: 'Round or wrinkled',
          tissue: 'surface',
          position: [-0.26, 0.55, 0.34],
          detail:
            'Round and wrinkled peas differ by a single gene affecting starch synthesis — the very trait Gregor Mendel tracked. Wrinkled seeds hold more sugar and less starch, so they shrink unevenly on drying.',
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
      framing: { yaw: 0, pitch: 0.04, zoom: 0.98, targetY: 0.5 },
      hotspots: [
        {
          id: 'cotyledon',
          title: 'Cotyledon',
          subtitle: 'Storage tissue (Starch and protein)',
          tissue: 'storage',
          position: [-0.21, 0.55, 0.12],
          detail:
            'Two hemispherical cotyledons that together dominate the seed. They store starch grains and protein bodies, and in peas they remain underground for the whole of germination.',
          side: 'left',
          order: 0,
        },
        {
          id: 'testa-section',
          title: 'Testa',
          subtitle: 'Seed coat (Protective layer)',
          tissue: 'coat',
          position: [0.305, 0.52, 0.06],
          detail:
            'A thin coat that splits readily once the cotyledons swell. Its low resistance to water is why peas can be sown into cool spring soil and still germinate promptly.',
          side: 'right',
          order: 0,
        },
        {
          id: 'plumule',
          title: 'Plumule',
          subtitle: 'Embryonic shoot',
          tissue: 'embryo',
          position: [-0.02, 0.8, 0.1],
          detail:
            'The shoot apex with the first leaf primordia and stipules already formed. In peas the plumule sits protected between the cotyledons at the top of the axis.',
          side: 'right',
          order: 1,
        },
        {
          id: 'epicotyl',
          title: 'Epicotyl',
          subtitle: 'Stem above the cotyledons',
          tissue: 'embryo',
          position: [-0.01, 0.62, 0.1],
          detail:
            'The segment above the cotyledon attachment. It is the epicotyl — not the hypocotyl — that elongates in a pea, which is exactly why the cotyledons never leave the soil.',
          side: 'right',
          order: 2,
        },
        {
          id: 'radicle',
          title: 'Radicle',
          subtitle: 'Embryonic root',
          tissue: 'embryo',
          position: [-0.015, 0.22, 0.1],
          detail:
            'The first root. It emerges downward through the testa and becomes a taproot that will carry nitrogen-fixing nodules within a few weeks.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Seed',
      caption: 'Biological development — epicotyl rise, cotyledons below ground.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.14, pitch: 0.1, zoom: 0.94, targetY: 0.48 },
      hotspots: [
        {
          id: 'shoot',
          title: 'Plumule and first leaves',
          subtitle: 'Emerging shoot',
          tissue: 'growth',
          position: [0.055, 0.86, 0.06],
          detail:
            'The first leaves and tendrils unfold above ground. Because the cotyledons stayed behind, everything the seedling shows above soil is new growth.',
          side: 'right',
          order: 0,
        },
        {
          id: 'epicotyl-hook',
          title: 'Epicotyl',
          subtitle: 'Elongating stem',
          tissue: 'growth',
          position: [0.05, 0.62, 0.07],
          detail:
            'The epicotyl arches and pushes upward while the cotyledons remain anchored. If the shoot tip is damaged, the buried cotyledons can support a replacement — a real frost advantage over beans.',
          side: 'right',
          order: 1,
        },
        {
          id: 'cotyledons-below',
          title: 'Cotyledons',
          subtitle: 'Reserve staying underground',
          tissue: 'storage',
          position: [-0.1, 0.48, 0.13],
          detail:
            'Hypogeal germination: the cotyledons never rise. They stay in the soil, feeding the seedling until exhausted, then decay in place.',
          side: 'left',
          order: 0,
        },
        {
          id: 'radicle-root',
          title: 'Taproot',
          subtitle: 'Primary root',
          tissue: 'growth',
          position: [-0.02, 0.15, 0.06],
          detail:
            'The taproot with its first laterals. Rhizobium leguminosarum will colonise these and form pink-centred nodules that fix atmospheric nitrogen.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'The pea is a dicot legume seed from the pea family (Fabaceae).',
    chips: ['Dicot', 'Fabaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'Two cotyledons hold the starch and protein reserve; they remain below ground throughout germination.',
    chips: ['Cotyledon reserve'],
    illustration: img(id, 'storage'),
    illustrationSrcSet: imgSet(id, 'storage'),
  },

  embryoParts: {
    body: 'The embryo contains four key parts.',
    chips: ['Two cotyledons'],
    parts: ['Plumule (shoot)', 'Cotyledons (storage)', 'Epicotyl (stem)', 'Radicle (root)'],
    illustration: img(id, 'hero'),
    illustrationSrcSet: imgSet(id, 'hero'),
  },

  germination: {
    body: 'Under the right conditions, the seed germinates and grows.',
    chips: ['7–10 days', 'Hypogeal'],
    video: {
      id: 'abrFT9UVdc0',
      title: 'Pea germination time lapse, underground. Hypogeal germination',
      channel: 'Neil Bromhall',
    },
    stages: [
      { label: 'Water uptake', detail: 'The thin testa admits water quickly and the seed swells.' },
      { label: 'Radicle emerges', detail: 'The root breaks through and forms a taproot.' },
      { label: 'Epicotyl rises', detail: 'The shoot pushes up while the cotyledons stay below.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Peas are grown across cool temperate regions and at altitude in the tropics.',
    chips: [],
    climate: 'Thrives in 10–22°C',
    rainfall: 'Moderate rainfall',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Peas serve as fresh vegetable, dried pulse, protein isolate and forage.',
    chips: ['Nitrogen fixer'],
    categories: [
      { icon: 'food', label: 'Food' },
      { icon: 'protein', label: 'Protein' },
      { icon: 'feed', label: 'Forage' },
      { icon: 'industrial', label: 'Soil health' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'The pea is one of the oldest domesticated crops, grown in the Near East for around 10,000 years. It also holds a unique place in science: Mendel’s experiments on pea seeds founded the whole discipline of genetics.',
        'Anatomically the pea is a good contrast partner for the bean. Both are legumes with two storage cotyledons, but they germinate in opposite ways.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Peas are dicotyledons in Fabaceae. Like other legumes they form root nodules with nitrogen-fixing bacteria — in the pea’s case Rhizobium leguminosarum.',
      ],
      points: [
        'Family: Fabaceae (legumes)',
        'Fruit type: a pod (legume) splitting along two sutures',
        'Embryo: dicotyledonous, hypogeal germination',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'A pea is close to spherical, with a thin testa and two hemispherical cotyledons that meet along a flat face. The embryonic axis lies in the groove between them.',
        'On the surface, the hilum shows as a small pale oval. The seed’s roundness or wrinkling is a visible expression of its starch chemistry.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The cotyledons store starch and protein. Peas are around 23% protein, and pea protein isolate has become a major ingredient in plant-based foods because it is allergen-friendly relative to soy.',
        'The round/wrinkled distinction comes down to a single gene for a starch-branching enzyme. Wrinkled peas cannot make starch efficiently, retain sugar, and collapse unevenly as they dry.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The pea embryo is well developed at maturity, with leaf primordia already present. Crucially, it is the epicotyl — the stem above the cotyledons — that elongates on germination.',
      ],
      points: [
        'Plumule — shoot apex with leaf and stipule primordia',
        'Epicotyl — elongates upward, leaving cotyledons in place',
        'Radicle — taproot, host to nitrogen-fixing nodules',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Peas germinate hypogeally. Because the growing point emerges from between buried cotyledons, a frost or grazing event that removes the shoot need not kill the plant — reserves remain underground to fund a second attempt.',
        'This is a genuine agronomic advantage: peas can be sown early into cold soil where a bean would fail.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Peas are cool-season and frost-tolerant, sown early and harvested before summer heat. High temperatures during flowering cause poor pod set.',
        'Field peas are grown dry for pulse and feed; garden peas are harvested immature while sugars are still high.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Peas contribute protein for people and livestock while adding nitrogen to the soil. As a cool-season legume they fill a rotation slot that warm-season beans and soybeans cannot.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Mendel’s seven traits included round versus wrinkled seeds and yellow versus green cotyledons.',
        'Wrinkled peas are the result of a defective starch-branching enzyme, which leaves them sweeter.',
        'Pea tendrils are modified leaflets, not modified stems.',
        'Because germination is hypogeal, a pea seedling can regrow after its shoot is destroyed.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'Where does a pea store its food reserve?',
      options: ['Endosperm', 'Two cotyledons', 'Testa', 'Epicotyl'],
      answer: 1,
      explanation:
        'As in other legumes, the endosperm is consumed during development and the reserve ends up in two cotyledons.',
    },
    {
      prompt: 'Pea germination is hypogeal. What does that mean?',
      options: [
        'The cotyledons are lifted above ground',
        'The cotyledons stay below ground and the epicotyl elongates',
        'Germination requires darkness',
        'The radicle emerges after the shoot',
      ],
      answer: 1,
      explanation:
        'In peas the epicotyl elongates, so the cotyledons remain in the soil. In beans the hypocotyl elongates and lifts them out.',
    },
    {
      prompt: 'What practical advantage does hypogeal germination give a pea?',
      options: [
        'Faster photosynthesis',
        'Reserves stay buried, so the seedling can regrow if the shoot is destroyed',
        'Deeper rooting',
        'Higher protein content',
      ],
      answer: 1,
      explanation:
        'With cotyledons safely underground, frost or grazing that removes the shoot need not kill the plant — it can fund a second shoot.',
    },
    {
      prompt: 'The difference between round and wrinkled peas is caused by:',
      options: [
        'Growing conditions',
        'A single gene affecting starch synthesis',
        'Seed maturity at harvest',
        'Testa thickness',
      ],
      answer: 1,
      explanation:
        'A single gene for a starch-branching enzyme. Wrinkled peas make starch poorly, retain sugar, and shrink unevenly on drying — one of Mendel’s original traits.',
    },
    {
      prompt: 'Which part of a pea embryo elongates during germination?',
      options: ['Hypocotyl', 'Epicotyl', 'Radicle only', 'Scutellum'],
      answer: 1,
      explanation:
        'The epicotyl — the stem above the cotyledons. That is the anatomical reason pea germination is hypogeal.',
    },
  ],

  searchTerms: [
    'garden pea', 'field pea', 'legume', 'pulse', 'cotyledon', 'testa', 'hilum', 'epicotyl',
    'hypogeal', 'dicot', 'mendel', 'wrinkled', 'nitrogen fixation', 'pisum', 'protein',
  ],
};
