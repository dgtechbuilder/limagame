/** Seed Atlas — content model.
 *
 * Nothing in the interface hard-codes crop content. Every string, image,
 * annotation coordinate, camera offset and material response below is supplied
 * per seed, so adding a ninth crop means adding one file to src/data/seeds/.
 */

export type SeedId =
  | 'maize' | 'wheat' | 'rice' | 'bean'
  | 'sunflower' | 'pea' | 'soybean' | 'cotton';

/** The six seed-science cards, in the order the learning sequence follows. */
export type CardId =
  | 'seedType' | 'storageTissue' | 'embryoParts'
  | 'germination' | 'distribution' | 'uses';

/** The three educational model states. Each seed ships one GLB per state. */
export type ViewId = 'whole' | 'section' | 'germinating';

/** Anatomical grouping — drives marker tint and the highlight shader. */
export type Tissue =
  | 'coat'       /* pericarp, testa, hull — protective layers        */
  | 'storage'    /* endosperm, cotyledon — the food reserve          */
  | 'transfer'   /* scutellum, aleurone — nutrient mobilisation      */
  | 'embryo'     /* plumule, radicle, embryonic axis                 */
  | 'surface'    /* hilum, micropyle, crease, brush hairs            */
  | 'growth';    /* emerged root, shoot, seedling leaves             */

export interface Hotspot {
  id: string;
  /** Label headline, e.g. "Endosperm". */
  title: string;
  /** The small second line in the callout, e.g. "Storage tissue (Starchy)". */
  subtitle: string;
  tissue: Tissue;
  /** Position in the model's own normalised space (y = 0 is the pedestal). */
  position: [number, number, number];
  /** Expanded teaching copy, revealed when the marker is selected. */
  detail: string;
  /** Preferred callout side; the layout falls back to whichever side fits. */
  side: 'left' | 'right';
  /** Vertical rank used to stack callouts without collisions (0 = topmost). */
  order: number;
}

export interface CameraFraming {
  /** Resting azimuth, radians. */
  yaw: number;
  /** Resting elevation, radians. */
  pitch: number;
  /** Multiplier on the auto-fitted distance — lets flat sections sit closer. */
  zoom: number;
  /** Fraction of model height the orbit target sits at. */
  targetY: number;
}

export interface ModelView {
  id: ViewId;
  /** Comes from the seed's data — never a global constant. */
  label: string;
  /** What this state teaches, shown under the selector and in the tip rail. */
  caption: string;
  /** Path under /seeds/<id>/. */
  file: string;
  /** Offline render of this exact GLB, used on the selector card. */
  thumbnail: string;
  framing: CameraFraming;
  hotspots: Hotspot[];
  /**
   * Optional per-state material exception. The default adaptation for each
   * state (matte cut tissue, wet germinating tissue) is derived automatically
   * in MaterialSystem.profileForView; this is only for specimens that need
   * something the rule does not give them.
   */
  material?: Partial<MaterialProfile>;
}

export type FactIcon = 'type' | 'storage' | 'germination' | 'importance' | 'family' | 'size';

export interface Fact {
  icon: FactIcon;
  label: string;
  value: string;
}

/**
 * How this seed answers light. Layered on top of the GLB's own baked
 * basecolour / normal / roughness maps by MaterialSystem + the TSL shading
 * nodes — the goal is that each crop keeps its real-world surface character.
 */
export interface MaterialProfile {
  /** Remaps the baked roughness map into this range. */
  roughness: [number, number];
  /** Dielectric specular level. Glossy beans high, matte sunflower hulls low. */
  specular: number;
  /** Strength of the wide, waxy highlight layer (maize, pea). */
  sheen: number;
  /** Sheen tint — warm for cereals, cool for legumes. */
  sheenColor: string;
  /** Faux subsurface gain: how much light appears to travel through the tissue. */
  translucency: number;
  /** Colour that transmitted light picks up. */
  subsurfaceColor: string;
  /** Rim/fresnel lift on grazing angles. */
  fresnel: number;
  /** Amplitude of procedural micro-roughness breakup (fibre, ridging, pitting). */
  microVariation: number;
  /** Spatial frequency of that breakup. */
  microScale: number;
  /** Extra diffuse fuzz for fibrous surfaces — cotton linters. */
  fuzz: number;
}

/**
 * A YouTube video that shows the thing a card describes.
 *
 * Every id here was resolved against YouTube's oEmbed endpoint, and the title
 * and channel are the ones it returned — so nothing is a plausible-looking
 * guess, and the attribution is accurate.
 */
export interface CardVideo {
  /** YouTube video id. */
  id: string;
  title: string;
  channel: string;
}

export interface EducationCard {
  /** Body copy for the card. */
  body: string;
  /** Small chips along the card footer. */
  chips: string[];
  /** Optional footage, shown in the card's detail view. */
  video?: CardVideo;
}

export interface GerminationStage {
  label: string;
  detail: string;
}

export interface UseCategory {
  /** One of the icon keys in components/icons.tsx. */
  icon: 'food' | 'feed' | 'oil' | 'fibre' | 'starch' | 'biofuel' | 'industrial' | 'protein';
  label: string;
}

export interface LessonSection {
  heading: string;
  paragraphs: string[];
  /** Optional pull-out list rendered as a bordered aside. */
  points?: string[];
}

export interface QuizQuestion {
  prompt: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  explanation: string;
}

export interface Seed {
  id: SeedId;
  commonName: string;
  scientificName: string;
  family: string;
  /** Small uppercase label above the name in the information panel. */
  category: string;

  /** Studio photograph of the seed — the seed-library row image. */
  thumbnail: string;
  thumbnailSrcSet: string;
  /** The repository's cut-away illustration. */
  hero: string;
  heroSrcSet: string;

  /** Two paragraphs for the information panel. */
  description: [string, string];
  facts: Fact[];

  /** Real seed length in millimetres — shown as a fact and used to give each
   *  crop a truthful relative presence in the viewer. */
  lengthMm: number;

  views: ModelView[];
  material: MaterialProfile;

  seedType: EducationCard & { illustration: string; illustrationSrcSet: string };
  storageTissue: EducationCard & { illustration: string; illustrationSrcSet: string };
  embryoParts: EducationCard & { illustration: string; illustrationSrcSet: string; parts: string[] };
  germination: EducationCard & { illustration: string; illustrationSrcSet: string; stages: GerminationStage[] };
  distribution: EducationCard & { illustration: string; illustrationSrcSet: string; climate: string; rainfall: string };
  uses: EducationCard & { illustration: string; illustrationSrcSet: string; categories: UseCategory[] };

  lesson: LessonSection[];
  quiz: QuizQuestion[];

  /** Extra vocabulary the search index should match on. */
  searchTerms: string[];
}
