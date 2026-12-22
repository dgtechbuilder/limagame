/* The codes a player can type on the first screen (src/first/Create.tsx). A demo code opens the fully built farm
   (demo.ts), for the team to show the game to partners; without one, or with a wrong one, the player starts on the
   partly built farm like everyone else. To add a code, add a line here. */

export type CodeKind = 'demo';

const CODES: Partial<Record<string, CodeKind>> = { DEANERY: 'demo' };

/** What a code opens, or null. Capitals, spaces and dashes do not matter. */
export const codeKind = (raw: string): CodeKind | null => CODES[raw.toUpperCase().replace(/[^A-Z0-9]/g, '')] ?? null;
