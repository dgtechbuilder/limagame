import type { Card, Shelf, Subject } from '../types';
import type { FactIcon, Seed, UseCategory } from '../seedTypes';
import { maize } from './maize';
import { wheat } from './wheat';
import { rice } from './rice';
import { bean } from './bean';
import { sunflower } from './sunflower';
import { pea } from './pea';
import { soybean } from './soybean';
import { cotton } from './cotton';

/* The Seeds shelf: the eight crops of Dean's Seed Atlas (lima-seed-fork), their files unchanged, turned into atlas
   subjects. Each has three real 3D models (whole, cut open, sprouting) with the Atlas's marker spots. */

const FACT_ICON: Record<FactIcon, string> = { type: '🌱', storage: '🍞', germination: '⏱️', importance: '⭐', family: '🌿', size: '📏' };
const USE_ICON: Record<UseCategory['icon'], string> = { food: '🍽️', feed: '🐄', oil: '🫒', fibre: '🧵', starch: '🍞', biofuel: '⛽', industrial: '🏭', protein: '💪' };
const SEED_ICON: Record<Seed['id'], string> = { maize: '🌽', wheat: '🌾', rice: '🍚', bean: '🫘', sunflower: '🌻', pea: '🫛', soybean: '🫘', cotton: '☁️' };

export function seedSubject(s: Seed): Subject {
  const cards: Card[] = [
    { id: 'seedType', icon: '🌱', title: 'Seed type', body: s.seedType.body, image: s.seedType.illustration, chips: s.seedType.chips },
    { id: 'storageTissue', icon: '🍞', title: 'Food store', body: s.storageTissue.body, image: s.storageTissue.illustration, chips: s.storageTissue.chips },
    { id: 'embryoParts', icon: '🔬', title: 'The baby plant (embryo)', body: s.embryoParts.body, image: s.embryoParts.illustration, chips: s.embryoParts.chips, list: s.embryoParts.parts },
    { id: 'germination', icon: '🌿', title: 'Sprouting', body: s.germination.body, image: s.germination.illustration, chips: s.germination.chips, steps: s.germination.stages, video: s.germination.video },
    {
      id: 'distribution', icon: '🌍', title: 'Where it grows', body: s.distribution.body, image: s.distribution.illustration,
      chips: [...s.distribution.chips, s.distribution.climate, s.distribution.rainfall].filter(Boolean),
    },
    { id: 'uses', icon: '🧺', title: 'What it is used for', body: s.uses.body, image: s.uses.illustration, chips: s.uses.chips, list: s.uses.categories.map(c => `${USE_ICON[c.icon]} ${c.label}`) },
  ];
  return {
    id: s.id,
    shelf: 'seeds',
    name: s.commonName,
    sub: s.scientificName,
    kind: s.category,
    icon: SEED_ICON[s.id],
    photo: s.thumbnail,
    blurb: [...s.description],
    facts: [...s.facts.map(f => ({ icon: FACT_ICON[f.icon], label: f.label, value: f.value })), { icon: '📏', label: 'Seed length', value: `${s.lengthMm} mm` }],
    views: s.views.map(v => ({
      id: v.id,
      label: v.label,
      caption: v.caption,
      model: { glb: v.file },
      thumb: v.thumbnail,
      yaw: v.framing.yaw,
      pitch: v.framing.pitch,
      zoom: v.framing.zoom,
      targetY: v.framing.targetY,
      markers: [...v.hotspots]
        .sort((a, b) => (a.side === b.side ? a.order - b.order : a.side === 'left' ? -1 : 1))
        .map(h => ({ id: h.id, title: h.title, sub: h.subtitle, detail: h.detail, at: h.position })),
    })),
    cards,
    lesson: s.lesson,
    quiz: s.quiz,
  };
}

export const SEEDS_SHELF: Shelf = {
  id: 'seeds',
  label: 'Seeds',
  icon: '🌽',
  lead: 'Eight crops, each as a real 3D seed: whole, cut open and sprouting.',
  subjects: [maize, bean, wheat, rice, sunflower, pea, soybean, cotton].map(seedSubject),
};
