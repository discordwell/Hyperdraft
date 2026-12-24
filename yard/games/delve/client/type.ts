// Delve!'s two typefaces, by name and by measure: what everything that reckons with letters reads (reckon.ts, phone/rect.tsx,
// the width of a plate's figures or of a title's capitals). The files are cut and measured by fonts/cut.py; typefaces.ts brings
// them to the page.

import { WIDTHS } from "./fonts/widths.ts";

/** The families: names, numbers and buttons in the one, words in the other. A page has no third. */
export const NAMES = "Delve Names";
export const WORDS = "Delve Words";

/** What stands between two letters of a name, a number or a button (the skin's sheet sets it), in ems. */
export const TRACK = 0.01;

/** Names and numbers; words; and a word set strong. */
export type Letters = keyof typeof WIDTHS;

/** How wide a string stands in one line, in ems, `track` after each of its letters. A sign the file has not counts as a wide one. */
export function ems(s: string, of: Letters, track = 0): number {
  const widths: Readonly<Record<string, number>> = WIDTHS[of];
  let n = 0;
  for (const c of s) n += (widths[c] ?? 0.7) + track;
  return n;
}

/** A name as a card writes it, in small letters, and a title or a button's word, in capitals. */
export const nameEms = (s: string): number => ems(s, "names", TRACK);
export const capsEms = (s: string): number => nameEms(s.toUpperCase());

/** How far under its line the lowest of the names' letters hangs, and how much of that the face's own line has room for, in ems (fonts/delve-names.woff2). */
export const HANGS = { most: 0.215, held: 0.14 } as const;

/** The first thing a card does, its numbers `big` times its letters (the shell's ui/card/style.ts sets both closer). */
export const firstEms = (s: string, big: number): number => s.split(/([+\u00d7]?\d+)/).reduce((n, part, i) => n + (i % 2 === 0 ? ems(part, "names", -0.01) : ems(part, "names", -0.03) * big), 0);

/** A figure's width in a count: all ten have one, and a little to spare. */
export const DIGIT_EM = 0.55;
