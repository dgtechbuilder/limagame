import type { MaizeStage } from './maize';
import seedling from './art/maize-seedling.webp';
import knee from './art/maize-knee.webp';
import tassel from './art/maize-tassel.webp';
import silk from './art/maize-silk.webp';
import fill from './art/maize-fill.webp';
import dry from './art/maize-dry.webp';

/** The maize plant's picture at each stage of growth (cut from Dean's picture of maize growing; see maize.ts). Kept
    apart from maize.ts so the game's rules load without the pictures (the play-tests import them in Node). */
export const MAIZE_ART: Record<MaizeStage, string> = { seedling, knee, tassel, silk, fill, dry };
