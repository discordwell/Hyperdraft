// How large the words of a page stand that is laid out by its own unit, for a player who has them larger (Settings, Text): by as
// many px as the shell's body grows, as `asText` does for a size in px (packages/shell/src/theme/text.ts). A phone's columns
// have room for half of it.

export const grown = (size: string, most = 16): string => `calc(${size} + min(${size}, ${most}px) * var(--text-more, 0))`;
export const grownOnPhone = (size: string): string => grown(size, HALF);
const HALF = 8;

/** The same as a number, for a page that lays itself out by the size of its words: the size it would have them at, for how large the player has them. */
export type Grows = (px: number, phone: boolean) => number;
export const asItIs: Grows = (px) => px;
export const growsBy = (more: number): Grows => (px, phone) => px + Math.min(px, phone ? HALF : 16) * more;

/** What the button to keep a run has of the run's line on a phone (ending.tsx, phone.ts `.m-run`). */
export const KEEP_WIDE = 118;
