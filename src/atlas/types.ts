import type * as THREE from 'three';
import type { AtlasShelf } from '../state';

/* The Farm atlas: a small learning tool for one thing at a time (a seed, a hand tool, a machine, an animal…).
   Pick a shelf, pick a subject, turn its 3D model and tap the numbered dots to learn its parts, read its cards and
   lesson, then check yourself with questions and a "find it on the model" round.

   It began as Dean's Seed Atlas (github.com/dgtechbuilder/lima-seed-fork). Nothing in the screens knows about seeds
   or tools: everything below is data, so a new subject is one more entry in a shelf file. */

export type ShelfId = AtlasShelf;

/** A numbered dot on the model: a part, what it is, and what it does. */
export interface Marker {
  id: string;
  /** its name: "Endosperm", "Blade" */
  title: string;
  /** a short second line: "Storage tissue (starchy)", "Cuts the soil" */
  sub: string;
  /** the teaching copy, shown when it is tapped */
  detail: string;
  /** where it is, in the model's own space (y up, 0 at the stand) */
  at: [number, number, number];
}

export interface CameraRest {
  /** resting turn around the model, radians (0 = from the front, +z) */
  yaw: number;
  /** resting height of the eye, radians */
  pitch: number;
  /** closer than the auto-fit (< 1) or further (> 1) */
  zoom?: number;
  /** where the eye looks, as a fraction of the model's height */
  targetY?: number;
}

/** One way of looking at the subject: the whole seed, a cut-open seed, a sprouting seed; a tool from the front. */
export interface View extends CameraRest {
  id: string;
  label: string;
  /** what this view teaches */
  caption: string;
  /** a compressed GLB (Draco, WebP textures) from public/atlas, or a model built in code */
  model: { glb: string } | { build: () => THREE.Object3D };
  /** a small picture of this view for its chip (optional) */
  thumb?: string;
  markers: Marker[];
}

export interface Fact {
  icon: string;
  label: string;
  value: string;
}

/** A card on the About tab: a picture, a few lines, and optional chips, a list or steps. */
export interface Card {
  id: string;
  icon: string;
  title: string;
  body: string;
  image?: string;
  chips?: string[];
  list?: string[];
  steps?: { label: string; detail: string }[];
  /** a YouTube video that shows it (opened on YouTube, not embedded) */
  video?: { id: string; title: string; channel: string };
}

export interface LessonSection {
  heading: string;
  paragraphs: string[];
  points?: string[];
}

export interface Question {
  prompt: string;
  options: string[];
  /** index into options */
  answer: number;
  explanation: string;
}

export interface Subject {
  id: string;
  shelf: ShelfId;
  name: string;
  /** the second line: a Latin name, or "Hand tool · digging" */
  sub: string;
  /** what kind of thing it is, in a word or two */
  kind: string;
  icon: string;
  /** a photo for its tile on the shelf (else the icon) */
  photo?: string;
  /** two short paragraphs */
  blurb: string[];
  facts: Fact[];
  views: View[];
  cards: Card[];
  lesson: LessonSection[];
  quiz: Question[];
}

export interface Shelf {
  id: ShelfId;
  label: string;
  icon: string;
  lead: string;
  subjects: Subject[];
}
