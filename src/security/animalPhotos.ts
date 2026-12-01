/** The game's real animal pictures (the brown cow and the brown hen of the examinations), for the morning dialog's
    scenes. Loaded through import.meta.glob so the play-tests, which import NightScene in Node, load without them. */
let files: Record<string, string> = {};
try {
  files = import.meta.glob('../livestock/art/{cow,hen}.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  /* in Node there is no import.meta.glob: the scenes draw no pictures there */
}

export const COW_PHOTO: string = files['../livestock/art/cow.webp'] ?? '';
export const HEN_PHOTO: string = files['../livestock/art/hen.webp'] ?? '';
