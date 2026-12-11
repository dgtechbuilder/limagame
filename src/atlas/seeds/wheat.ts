import type { Seed } from '../seedTypes';
import { img, imgSet, model, viewThumb, rowThumb, rowThumbSet } from '../seedAsset';

const id = 'wheat' as const;

export const wheat: Seed = {
  id,
  commonName: 'Wheat',
  scientificName: 'Triticum aestivum',
  family: 'Poaceae',
  category: 'Cereal grain',

  thumbnail: rowThumb(id),
  thumbnailSrcSet: rowThumbSet(id),
  hero: img(id, 'hero'),
  heroSrcSet: imgSet(id, 'hero'),

  description: [
    'Wheat is a cereal grain whose starchy endosperm is milled into flour. Its unique gluten proteins are what allow bread dough to rise and hold structure.',
    'Each grain carries a large endosperm, a fibrous bran coat and an oil-rich germ at one end. Standard white flour is the endosperm alone; wholemeal keeps all three.',
  ],

  facts: [
    { icon: 'type', label: 'Type', value: 'Monocot' },
    { icon: 'storage', label: 'Storage tissue', value: 'Endosperm' },
    { icon: 'germination', label: 'Germination', value: '4–7 days' },
    { icon: 'importance', label: 'Importance', value: 'Bread cereal' },
  ],

  lengthMm: 7,

  material: {
    roughness: [0.42, 0.78],
    specular: 0.28,
    sheen: 0.12,
    sheenColor: '#f6e4bd',
    translucency: 0.2,
    subsurfaceColor: '#d8b473',
    fresnel: 0.22,
    microVariation: 0.22,
    microScale: 34,
    fuzz: 0.06,
  },

  views: [
    {
      id: 'whole',
      label: 'Whole Grain',
      caption: 'External morphology — bran surface, crease and brush.',
      file: model(id, 'whole'),
      thumbnail: viewThumb(id, 'whole'),
      framing: { yaw: -0.3, pitch: 0.14, zoom: 1, targetY: 0.5 },
      hotspots: [
        {
          id: 'brush',
          title: 'Brush hairs',
          subtitle: 'Apical bristles',
          tissue: 'surface',
          position: [0, 0.92, 0.07],
          detail:
            'A tuft of fine hairs at the tip of the grain, opposite the germ. Millers use the brush end to orient grain, and its presence is one of the quickest ways to tell wheat from barley or rye at a glance.',
          side: 'right',
          order: 0,
        },
        {
          id: 'bran-surface',
          title: 'Bran',
          subtitle: 'Multi-layered outer coat',
          tissue: 'coat',
          position: [0.14, 0.62, 0.15],
          detail:
            'Several distinct tissues make up what milling calls bran: the pericarp — itself layered into epidermis, cross cells and tube cells — then the testa, the hyaline layer and the aleurone. Together they carry most of the grain’s fibre, B vitamins and minerals, and are removed to make white flour.',
          side: 'right',
          order: 1,
        },
        {
          id: 'crease',
          title: 'Crease',
          subtitle: 'Longitudinal furrow',
          tissue: 'surface',
          position: [-0.03, 0.5, 0.18],
          detail:
            'A deep groove running the length of the grain, folding bran inward toward the centre. It is the reason wheat cannot be cleanly de-hulled like rice: the crease traps dirt and bran that no polishing step can reach.',
          side: 'left',
          order: 0,
        },
        {
          id: 'germ-end',
          title: 'Germ end',
          subtitle: 'Embryo position',
          tissue: 'embryo',
          position: [0, 0.13, 0.14],
          detail:
            'The embryo sits at the blunt base of the grain and is roughly 3% of its weight. Rich in oil and vitamin E, the germ is separated during milling because that same oil turns flour rancid within weeks.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'section',
      label: 'Longitudinal Section',
      caption: 'Internal anatomy — bran, endosperm and germ.',
      file: model(id, 'section'),
      thumbnail: viewThumb(id, 'section'),
      framing: { yaw: 0, pitch: 0.04, zoom: 0.93, targetY: 0.5 },
      hotspots: [
        {
          id: 'bran',
          title: 'Bran',
          subtitle: 'Pericarp and testa (Protective layers)',
          tissue: 'coat',
          position: [0.135, 0.72, 0.05],
          detail:
            'The layered outer wall. Tough, fibrous and largely indigestible, it defends the grain against moisture, fungi and insects during storage, which can run for years in good conditions.',
          side: 'right',
          order: 0,
        },
        {
          id: 'aleurone',
          title: 'Aleurone',
          subtitle: 'Living enzyme layer',
          tissue: 'transfer',
          position: [0.115, 0.52, 0.06],
          detail:
            'A single cell layer, and the only living tissue in the mature grain’s outer wall. Botanically it is the outermost endosperm, though milling removes it with the bran. On receiving a gibberellin signal from the embryo it manufactures amylases and releases them into the endosperm — the switch that starts germination, and the same reaction exploited in malting.',
          side: 'right',
          order: 1,
        },
        {
          id: 'endosperm',
          title: 'Endosperm',
          subtitle: 'Storage tissue (Starch and gluten)',
          tissue: 'storage',
          position: [-0.06, 0.62, 0.08],
          detail:
            'About 83% of the grain. Starch granules sit in a protein matrix, and it is that protein — gliadin plus glutenin — which hydrates into gluten. No other cereal forms a comparable elastic network, which is why bread is a wheat product.',
          side: 'left',
          order: 0,
        },
        {
          id: 'germ',
          title: 'Germ',
          subtitle: 'Embryo (Plumule and radicle)',
          tissue: 'embryo',
          position: [0.09, 0.3, 0.08],
          detail:
            'The living plant in miniature: shoot apex, root apex and the vascular connections between them, all packed into 3% of the grain’s mass and concentrated with oil, protein and vitamin E.',
          side: 'right',
          order: 2,
        },
        {
          id: 'scutellum',
          title: 'Scutellum',
          subtitle: 'Cotyledon (Food transfer)',
          tissue: 'transfer',
          position: [0.045, 0.44, 0.08],
          detail:
            'The shield-shaped cotyledon between germ and endosperm. It absorbs the sugars released by the aleurone’s enzymes and feeds them into the embryo, working purely as a transfer tissue.',
          side: 'left',
          order: 1,
        },
      ],
    },
    {
      id: 'germinating',
      label: 'Germinating Grain',
      caption: 'Biological development — seminal roots and coleoptile.',
      file: model(id, 'germinating'),
      thumbnail: viewThumb(id, 'germinating'),
      framing: { yaw: -0.1, pitch: 0.09, zoom: 0.94, targetY: 0.47 },
      hotspots: [
        {
          id: 'coleoptile',
          title: 'Coleoptile',
          subtitle: 'Shoot sheath',
          tissue: 'growth',
          position: [0, 0.85, 0.04],
          detail:
            'A pale, pointed sleeve that carries the first leaf upward. It elongates only far enough to reach light, then stops and lets the true leaf break through its tip.',
          side: 'right',
          order: 0,
        },
        {
          id: 'grain-remnant',
          title: 'Grain',
          subtitle: 'Reserve still attached',
          tissue: 'storage',
          position: [0.02, 0.55, 0.15],
          detail:
            'The endosperm is being emptied from the inside out. Wheat seedlings depend on it until roughly the three-leaf stage, when photosynthesis finally covers their own costs.',
          side: 'left',
          order: 0,
        },
        {
          id: 'coleorhiza',
          title: 'Coleorhiza',
          subtitle: 'Root sheath',
          tissue: 'growth',
          position: [0.02, 0.22, 0.06],
          detail:
            'A short protective collar that the radicle punches through on its way out. It is a brief structure — visible for a day or two before the roots outgrow it entirely.',
          side: 'right',
          order: 1,
        },
        {
          id: 'seminal-roots',
          title: 'Seminal roots',
          subtitle: 'First root system',
          tissue: 'growth',
          position: [-0.06, 0.12, 0.05],
          detail:
            'Wheat sends out three to six seminal roots almost simultaneously, giving it a fibrous root system from the very first days — an advantage in the cool, damp conditions it is usually sown into.',
          side: 'left',
          order: 1,
        },
      ],
    },
  ],

  seedType: {
    body: 'Wheat is a monocot cereal seed from the grass family (Poaceae).',
    chips: ['Monocot', 'Poaceae'],
    illustration: img(id, 'plant'),
    illustrationSrcSet: imgSet(id, 'plant'),
  },

  storageTissue: {
    body: 'The endosperm stores starch and the gluten-forming proteins that give wheat flour its baking strength.',
    chips: ['Starch and gluten'],
    illustration: img(id, 'storage'),
    illustrationSrcSet: imgSet(id, 'storage'),
  },

  embryoParts: {
    body: 'The germ contains three key parts.',
    chips: ['Single cotyledon'],
    parts: ['Plumule (shoot)', 'Scutellum (cotyledon)', 'Radicle (root)'],
    illustration: img(id, 'hero'),
    illustrationSrcSet: imgSet(id, 'hero'),
  },

  germination: {
    body: 'Under the right conditions, the grain germinates and grows.',
    chips: ['4–7 days', 'Hypogeal'],
    video: {
      id: 'Pq0BefiSJlM',
      title: 'AMAZING SEED GERMINATION TIME-LAPSE #3 WHEAT',
      channel: 'OGNIS Lab.',
    },
    stages: [
      { label: 'Water uptake', detail: 'The grain imbibes water and the aleurone activates.' },
      { label: 'Radicle emerges', detail: 'Seminal roots break through the coleorhiza.' },
      { label: 'Coleoptile grows', detail: 'The shoot sheath rises and the first leaf emerges.' },
    ],
    illustration: img(id, 'germination'),
    illustrationSrcSet: imgSet(id, 'germination'),
  },

  distribution: {
    body: 'Wheat grows across temperate regions and is the most widely planted crop on Earth.',
    chips: [],
    climate: 'Thrives in 12–25°C',
    rainfall: 'Low to moderate rainfall',
    illustration: img(id, 'geography'),
    illustrationSrcSet: imgSet(id, 'geography'),
  },

  uses: {
    body: 'Wheat underpins bread, pasta and a large share of the world’s daily calories.',
    chips: ['Global staple crop'],
    categories: [
      { icon: 'food', label: 'Flour' },
      { icon: 'food', label: 'Bread' },
      { icon: 'feed', label: 'Feed' },
      { icon: 'starch', label: 'Starch' },
    ],
    illustration: img(id, 'uses'),
    illustrationSrcSet: imgSet(id, 'uses'),
  },

  lesson: [
    {
      heading: 'Introduction',
      paragraphs: [
        'Bread wheat was domesticated in the Fertile Crescent about 10,000 years ago and now covers more farmland than any other crop. Its grain is unremarkable to look at, but it contains a protein system no other cereal matches.',
        'Understanding a wheat grain is largely a matter of understanding three regions — bran, endosperm and germ — because every milling decision and most nutritional debates about wheat come down to which of the three end up in the flour.',
      ],
    },
    {
      heading: 'Botanical classification',
      paragraphs: [
        'Bread wheat is a hexaploid: it carries three complete genomes, inherited from three different wild grasses through two natural hybridisation events. That genetic redundancy is part of why wheat tolerates such a wide range of climates.',
      ],
      points: [
        'Family: Poaceae (true grasses)',
        'Fruit type: caryopsis, free-threshing at maturity',
        'Genome: hexaploid (AABBDD), 6 sets of chromosomes',
      ],
    },
    {
      heading: 'Seed anatomy',
      paragraphs: [
        'A wheat grain is ovoid with a deep crease running its whole length. Under the crease the bran folds inward, which makes wheat impossible to polish clean the way rice is polished.',
        'The germ sits at the blunt base. The pointed end carries the brush hairs. Between them, the endosperm fills almost everything.',
      ],
    },
    {
      heading: 'Storage tissue',
      paragraphs: [
        'The endosperm is roughly 83% of grain weight. Starch granules are embedded in a protein matrix of gliadin and glutenin; add water and knead, and those two proteins cross-link into gluten — an elastic network that traps fermentation gas.',
        'Hard wheats carry more protein and give strong bread flour. Soft wheats carry less and suit cakes and biscuits. Durum, a different species, is harder still and goes to pasta.',
      ],
    },
    {
      heading: 'The embryo',
      paragraphs: [
        'The germ is only about 3% of the grain but holds nearly all of its oil and vitamin E. It contains the plumule, the radicle, and the scutellum that connects the embryo to its food supply.',
      ],
      points: [
        'Plumule — shoot apex sheathed by the coleoptile',
        'Radicle — first root, emerging through the coleorhiza',
        'Scutellum — cotyledon working as a nutrient bridge',
      ],
    },
    {
      heading: 'Germination',
      paragraphs: [
        'Water enters and the embryo releases gibberellin. The aleurone responds by secreting amylases that convert endosperm starch to maltose and glucose. The scutellum absorbs those sugars and feeds the growing embryo.',
        'Maltsters interrupt this process deliberately: they let germination run just far enough to build up enzymes and sugars, then kiln the grain to stop it.',
      ],
    },
    {
      heading: 'Crop production',
      paragraphs: [
        'Winter wheat is sown in autumn and needs a cold period — vernalisation — before it will flower. Spring wheat skips that requirement and is sown into shorter, warmer seasons.',
        'Wheat is largely self-pollinating, which keeps varieties genetically stable and made it a natural subject for the dwarfing and yield work of the Green Revolution.',
      ],
    },
    {
      heading: 'Importance',
      paragraphs: [
        'Wheat supplies roughly a fifth of all human dietary calories and about the same share of protein. Because it is traded globally and stores well, wheat markets propagate weather shocks from one continent to bread prices on another.',
      ],
    },
    {
      heading: 'Interesting facts',
      paragraphs: [],
      points: [
        'Gluten is not present in the grain — it forms only when flour proteins are hydrated and worked.',
        'The crease means wheat bran can never be fully removed by polishing, unlike rice.',
        'Wheat germ is removed from white flour mainly because its oil makes flour go rancid.',
        'A single wheat plant can produce 50 or more grains on one ear.',
      ],
    },
  ],

  quiz: [
    {
      prompt: 'Which tissue stores most of the food reserve in wheat?',
      options: ['Bran', 'Endosperm', 'Germ', 'Aleurone'],
      answer: 1,
      explanation:
        'The endosperm is about 83% of the grain. Bran is the protective coat and the germ is the embryo.',
    },
    {
      prompt: 'Which grain component gives wheat flour its bread-making ability?',
      options: [
        'Starch granules in the endosperm',
        'Oil in the germ',
        'Gluten-forming proteins in the endosperm',
        'Fibre in the bran',
      ],
      answer: 2,
      explanation:
        'Gliadin and glutenin hydrate into gluten, an elastic network that traps gas from fermentation. No other cereal forms it as effectively.',
    },
    {
      prompt: 'What does the aleurone layer do during germination?',
      options: [
        'Stores the grain’s oil reserve',
        'Secretes enzymes that break down endosperm starch',
        'Protects the grain from insects',
        'Becomes the first green leaf',
      ],
      answer: 1,
      explanation:
        'The aleurone is a living layer that releases amylases in response to gibberellin from the embryo — the trigger that unlocks the starch reserve.',
    },
    {
      prompt: 'Why is white flour less nutritious than wholemeal?',
      options: [
        'Bleaching destroys its vitamins',
        'The bran and germ, which carry most fibre and micronutrients, are removed',
        'The starch is chemically altered during milling',
        'Gluten displaces the vitamins',
      ],
      answer: 1,
      explanation:
        'White flour is endosperm only. Removing bran and germ strips out most of the fibre, B vitamins, minerals and vitamin E.',
    },
    {
      prompt: 'What is the function of the coleoptile?',
      options: [
        'It absorbs water from the soil',
        'It stores starch for the seedling',
        'It sheathes and protects the first leaf as it pushes through soil',
        'It anchors the seedling',
      ],
      answer: 2,
      explanation:
        'The coleoptile is a protective sleeve. It takes the abrasion of pushing through soil so the leaf inside emerges undamaged.',
    },
  ],

  searchTerms: [
    'bread', 'flour', 'gluten', 'bran', 'endosperm', 'germ', 'aleurone', 'caryopsis',
    'crease', 'coleoptile', 'monocot', 'cereal', 'hexaploid', 'durum', 'malting', 'triticum',
  ],
};
