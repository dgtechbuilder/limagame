import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'bean' as const;

export const bean: Seed = {
  id,
  commonName: 'Bean',
  scientificName: 'Phaseolus vulgaris',
  family: 'Fabaceae',
  category: 'Grain legume',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'The common bean is a dicot legume. Unlike cereals it has no endosperm at maturity — food is stored instead in two thick cotyledons that fill almost the whole seed.',
    'A glossy testa encloses the pair of cotyledons and the embryonic axis. On germination the cotyledons are lifted above ground, greening briefly before they shrivel away.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Dicot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Cotyledons' },
    { icon: 'germination', label: 'Germination', value: '6–10 days' },
    { icon: 'importance', label: 'Importance', value: 'Protein crop' },
  ],

  lengthMm: 15,

  material: {
    roughness: [0.1, 0.3],
    specular: 0.75,
    sheen: 0.1,
    sheenColor: '#ffd9d0',
    translucency: 0.14,
    subsurfaceColor: '#8f2c24',
    fresnel: 0.45,
    microVariation: 0.06,
    microScale: 40,
    fuzz: 0,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Seed',
      caption: 'External morphology — testa, hilum and micropyle.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.3, pitch: 0.14, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'testa',
          title: 'Testa',
          subtitle: 'Seed coat (True seed coat)',
          tissue: 'coat',
          position: [-0.13, 0.72, 0.25],
          detail:
            'A genuine seed coat, unlike the fruit wall of a cereal grain. It is glossy, waterproof and tough — the reason dry beans need soaking, and the reason they store for years without spoiling.',
          side: 'left',
          order: 0,
        },
        {
          id: 'wax',
          title: 'Cuticle',
          subtitle: 'Waxy surface layer',
          tissue: 'surface',
          position: [-0.07, 0.22, 0.26],
          detail:
            'A thin wax film over the testa gives the bean its shine and keeps water out. It is what makes an unsoaked bean shed water rather than absorb it.',
          side: 'left',
          order: 1,
        },
        {
          id: 'hilum',
          title: 'Hilum',
          subtitle: 'Attachment scar',
          tissue: 'surface',
          position: [0.2, 0.44, 0.11],
          detail:
            'The oval scar where the seed was joined to the pod by its funiculus — the plant’s umbilical cord. Every nutrient the seed ever received passed through this point.',
          side: 'right',
          order: 0,
        },
        {
          id: 'micropyle',
          title: 'Micropyle',
          subtitle: 'Water entry pore',
          tissue: 'surface',
          position: [0.2, 0.3, 0.12],
          detail:
            'A minute pore beside the hilum, left over from where the pollen tube entered the ovule. During soaking it is the main route water takes into the seed.',
          side: 'right',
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
      framing: { yaw: 0, pitch: 0.04, zoom: 0.96, targetY: 0.5 },
      hotspots: [
        {
          id: 'cotyledon',
          title: 'Cotyledon',
          subtitle: 'Storage tissue (Starch and protein)',
          tissue: 'storage',
          position: [-0.09, 0.55, 0.13],
          detail:
            'One of two thick seed leaves that together make up around 90% of the seed. They hold starch and protein — not oil — which is why beans are a staple protein source rather than an oilseed.',
          side: 'left',
          order: 0,
        },
        {
          id: 'testa-section',
          title: 'Testa',
          subtitle: 'Seed coat (Protective layer)',
          tissue: 'coat',
          position: [-0.205, 0.3, 0.07],
          detail:
            'In section the coat is revealed as a thin but multi-layered shell. Its impermeability is deliberate: it enforces a dormancy that stops seeds germinating inside a wet pod.',
          side: 'left',
          order: 1,
        },
        {
          id: 'plumule',
          title: 'Plumule',
          subtitle: 'Embryonic shoot',
          tissue: 'embryo',
          position: [0.075, 0.82, 0.09],
          detail:
            'Already a recognisable pair of miniature leaves folded between the cotyledons. Because the shoot is this far developed before germination, beans establish quickly once conditions allow.',
          side: 'right',
          order: 0,
        },
        {
          id: 'hypocotyl',
          title: 'Hypocotyl',
          subtitle: 'Stem below the cotyledons',
          tissue: 'embryo',
          position: [0.135, 0.45, 0.1],
          detail:
            'The segment between root and cotyledons. In beans it elongates into a hook that pulls the cotyledons up out of the soil — epigeal germination, and the reason a bean seedling arrives with two fat seed leaves attached.',
          side: 'right',
          order: 1,
        },
        {
          id: 'radicle',
          title: 'Radicle',
          subtitle: 'Embryonic root',
          tissue: 'embryo',
          position: [0.145, 0.22, 0.1],
          detail:
            'The first root, pointing toward the micropyle so it can exit the seed by the shortest possible path. It becomes the taproot of the mature plant.',
          side: 'right',
          order: 2,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Seed',
      caption: 'Biological development — hypocotyl hook and taproot.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.14, pitch: 0.1, zoom: 0.94, targetY: 0.48 },
      hotspots: [
        {
          id: 'shoot',
          title: 'Epicotyl and leaves',
          subtitle: 'First true leaves',
          tissue: 'growth',
          position: [0.09, 0.85, 0.06],
          detail:
            'Once the hook has straightened, the epicotyl carries the first true leaves into the light. These are the seedling’s first real photosynthetic organs.',
          side: 'right',
          order: 0,
        },
        {
          id: 'hook',
          title: 'Hypocotyl hook',
          subtitle: 'Arched stem',
          tissue: 'growth',
          position: [0.09, 0.62, 0.1],
          detail:
            'The hypocotyl arches as it grows so that the delicate shoot tip is dragged upward backwards, shielded behind the bend. Only after breaking the surface does light trigger it to straighten.',
          side: 'right',
          order: 1,
        },
        {
          id: 'coat-split',
          title: 'Splitting testa',
          subtitle: 'Coat shed',
          tissue: 'coat',
          position: [-0.08, 0.55, 0.14],
          detail:
            'Swelling cotyledons rupture the seed coat along the hilum. The testa is then simply abandoned in the soil, often still visible days later.',
          side: 'left',
          order: 0,
        },
        {
          id: 'taproot',
          title: 'Taproot',
          subtitle: 'Primary root with laterals',
          tissue: 'growth',
          position: [-0.02, 0.18, 0.06],
          detail:
            'The radicle becomes a strong central taproot with lateral branches. Rhizobium bacteria colonise those laterals and form the nodules that fix atmospheric nitrogen.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'The common bean is a dicot legume seed from the pea family (Fabaceae).',
    chips: ['Dicot', 'Fabaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'Two thick cotyledons store the starch and protein reserve; there is no endosperm left at maturity.',
    chips: ['Cotyledon reserve'],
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
    chips: ['6–10 days', 'Epigeal'],
    video: {
      id: 'w77zPAtVTuI',
      title: 'Bean Time-Lapse - 25 days | Soil cross section',
      channel: 'GPhase',
    },
    stages: [
      { label: 'Water uptake', detail: 'Water enters at the micropyle and the seed swells, splitting the testa.' },
      { label: 'Radicle emerges', detail: 'The root pushes out and forms a taproot.' },
      { label: 'Hypocotyl lifts', detail: 'An arching stem pulls the cotyledons above ground.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Common beans are grown throughout the Americas, Africa and South Asia.',
    chips: [],
    climate: 'Thrives in 18–28°C',
    rainfall: 'Moderate rainfall',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Beans are a cornerstone protein crop and a nitrogen-fixing rotation partner.',
    chips: ['Nitrogen fixer'],
    categories: [
      { icon: 'food', label: 'Food' },
      { icon: 'protein', label: 'Protein' },
      { icon: 'feed', label: 'Feed' },
      { icon: 'industrial', label: 'Soil health' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'The common bean was domesticated twice — once in Mesoamerica and once in the Andes — and both lineages spread worldwide. It is the classic teaching seed in biology because its anatomy is large enough to dissect by hand.',
        'Beans also demonstrate the fundamental split in seed design: cereals bank their food in endosperm, legumes bank it in cotyledons.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Beans are dicotyledons in Fabaceae, the third-largest plant family. Nearly all Fabaceae form root nodules with nitrogen-fixing bacteria, which is why legumes appear in almost every traditional crop rotation.',
      ],
      points: [
        'Family: Fabaceae (legumes)',
        'Fruit type: a true pod (legume), splitting along two sutures',
        'Embryo: dicotyledonous, two storage cotyledons',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'Split a soaked bean and it separates cleanly into two cotyledons. Nestled at the joint is the embryonic axis: plumule at the top, hypocotyl in the middle, radicle at the bottom.',
        'On the outside, the hilum scar and the micropyle beside it are visible to the naked eye — the attachment point and the water entry pore.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The endosperm is consumed during seed development, its contents transferred into the cotyledons. Those cotyledons then hold roughly 90% of the seed’s mass as starch and protein.',
        'Beans are around 22% protein but low in the amino acid methionine, while cereals are low in lysine and beans are rich in it. This is the chemistry behind pairings like beans and maize, or dal and rice.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The bean embryo is unusually well developed before germination even begins — the plumule already carries recognisable folded leaves. That head start is why beans emerge fast once soil warms.',
      ],
      points: [
        'Plumule — shoot with the first true leaves already formed',
        'Hypocotyl — arches to lift the cotyledons clear of the soil',
        'Radicle — becomes the taproot and hosts nitrogen-fixing nodules',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Water enters through the micropyle, the seed doubles in volume, and the testa splits. The radicle emerges first, then the hypocotyl bends into a hook and pushes upward, dragging the cotyledons behind it.',
        'This is epigeal germination. The cotyledons briefly turn green above ground, then wither once the true leaves take over.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Beans are warm-season and frost-sensitive, and dislike waterlogged soil. Their nitrogen fixation means they need little nitrogen fertiliser and leave residual nitrogen for the following crop.',
        'Both bush and climbing types exist; climbers yield more but need support, which is the origin of intercropping beans with maize.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Beans are among the most important protein sources for low-income households worldwide, and the least resource-intensive. Growing them also raises soil nitrogen — a rare case of a crop improving the field it grows in.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Raw kidney beans contain phytohaemagglutinin and must be boiled — not slow-cooked — to be safe.',
        'The bean was domesticated independently in Mesoamerica and the Andes from the same wild species.',
        'Bean cotyledons photosynthesise for a few days above ground before dying back.',
        'A bean crop can leave 30–50 kg of nitrogen per hectare behind for the next crop.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'Which tissue stores the food reserve in a bean seed?',
      options: ['Endosperm', 'Two cotyledons', 'Testa', 'Scutellum'],
      answer: 1,
      explanation:
        'The endosperm is consumed during seed development. Its contents are transferred into two thick cotyledons, which are about 90% of the mature seed.',
    },
    {
      prompt: 'What is the function of the hypocotyl hook in a germinating bean?',
      options: [
        'It absorbs water from the soil',
        'It anchors the seedling',
        'It shields the shoot tip while pulling the cotyledons above ground',
        'It stores starch for the seedling',
      ],
      answer: 2,
      explanation:
        'The arch drags the shoot tip up backwards so soil abrades the bend rather than the growing point. Light then triggers it to straighten.',
    },
    {
      prompt: 'The hilum on a bean seed is:',
      options: [
        'The pore where water enters',
        'The scar where the seed was attached to the pod',
        'The point where the radicle emerges',
        'A gland that secretes enzymes',
      ],
      answer: 1,
      explanation:
        'The hilum is the attachment scar left by the funiculus. The micropyle — the water entry pore — is the smaller opening beside it.',
    },
    {
      prompt: 'Why are beans commonly grown in rotation with cereals?',
      options: [
        'They shade out weeds',
        'They fix atmospheric nitrogen and leave it in the soil',
        'They deter insects chemically',
        'They break up compacted subsoil',
      ],
      answer: 1,
      explanation:
        'Root nodules containing Rhizobium bacteria fix atmospheric nitrogen. Residual nitrogen benefits the following crop.',
    },
    {
      prompt: 'Bean germination is described as epigeal. This means:',
      options: [
        'The cotyledons stay below ground',
        'The cotyledons are lifted above ground',
        'Germination requires light',
        'The seed germinates while still in the pod',
      ],
      answer: 1,
      explanation:
        'Epigeal germination lifts the cotyledons above the soil surface — the hypocotyl does the lifting. Peas, by contrast, are hypogeal.',
    },
  ],

  searchTerms: [
    'kidney bean', 'legume', 'cotyledon', 'testa', 'hilum', 'micropyle', 'hypocotyl',
    'epigeal', 'dicot', 'nitrogen fixation', 'rhizobium', 'protein', 'phaseolus', 'pulse',
  ],
};
