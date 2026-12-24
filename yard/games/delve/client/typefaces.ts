// Brings Delve!'s typefaces to the page before its first layout: Londrina Solid for names, numbers and buttons, Fira Sans
// Condensed for words (both under the Open Font License, their texts in fonts/), cut to the signs the game writes. Letters cut
// by hand for the one, as the blocks are; a plain narrow face for the other, so that a card's words stand in one size (as
// asked, 2026-12-24).

import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import names from "./fonts/delve-names.woff2";
import strong from "./fonts/delve-strong.woff2";
import words from "./fonts/delve-words.woff2";
import { NAMES, TRACK, WORDS } from "./type.ts";

/**
 * `fontDisplay` is no word of the script's own FontFace: the page that stands before the script writes it into its rule
 * (packages/shell/node/early.ts), which would have a word shown in the device's face first and change under the player's eyes.
 */
type Cut = { readonly weight: string; readonly display: "block"; readonly fontDisplay: "block" };
const cut = (weight: string): Cut => ({ weight, display: "block", fontDisplay: "block" });
const [ANY, PLAIN, STRONG] = [cut("100 900"), cut("100 640"), cut("650 900")];

/**
 * The page that stands before the script is written as the game is built (SSR there): it carries the title's letters in
 * itself, 25 KB, for a file asked for beside the script comes seconds after the buttons they stand on (Pelagic's faces.ts).
 * And its sentences' letters, 9 KB: as a file they came 0.4 s after the title, and its sentences with them (2026-12-24).
 */
const [first, quiet] = import.meta.env.SSR ? [(await import("./fonts/delve-names.woff2?inline")).default, (await import("./fonts/delve-words.woff2?inline")).default] : [names, words];

const FACES: readonly (readonly [family: string, url: string, how: Cut])[] = [
  [NAMES, first, ANY],
  [WORDS, quiet, PLAIN],
  [WORDS, strong, STRONG],
];

/**
 * What stands in for a file that has not come after three seconds: the device's Arial (or its twin), drawn as wide as ours
 * over the game's own names and sentences and on a line of the same height, so that no line breaks anew when the file comes.
 */
type Late = { readonly family: string; readonly weight: string; readonly like: readonly string[]; readonly wide: number; readonly line: readonly [number, number] };
const REGULAR = ["Arial", "Liberation Sans", "Roboto"], BOLD = ["Arial Bold", "Arial-BoldMT", "Liberation Sans Bold", "Roboto Bold"];
const LATE: readonly Late[] = [
  { family: `${NAMES} Late`, weight: "100 900", like: BOLD, wide: 0.808, line: [0.86, 0.14] },
  { family: `${WORDS} Late`, weight: "100 640", like: REGULAR, wide: 0.93, line: [0.935, 0.265] },
  { family: `${WORDS} Late`, weight: "650 900", like: BOLD, wide: 0.867, line: [0.935, 0.265] },
];
/** A line's measures are the face's own after it is made narrower, so they are given that much larger. */
const share = (n: number, wide = 1): string => `${Math.round((1000 * n) / wide) / 10}%`;

export const FAMILIES = { names: `"${NAMES}", "${NAMES} Late", sans-serif`, words: `"${WORDS}", "${WORDS} Late", sans-serif` } as const;

/**
 * The families' own rules in the skin's sheet: how close their letters stand; each letter as wide as its file says, where a
 * system fits it to its own grid and a name of 13 px came out a fifth wider than its tab (seen on a phone's hand, 2026-12-24; a
 * button asks for it by itself, for a browser takes it from it); a sentence in a button in the quiet letters; and a card's name
 * in small letters, which stands on one line on every card (as asked, 2026-12-24).
 */
export const TYPE_CSS = `:root { --track-display: ${TRACK}em; }
:root, button, input, select, textarea { text-rendering: geometricPrecision; }
:where(button) :where([data-words="rules"], [data-words="story"]) { font-family: var(--font-body); letter-spacing: normal; }
:is(.card-bar .display, [data-small-name], [data-tab-name], [data-tile-name]) { text-transform: none; }
[data-tile-name] { white-space: nowrap; }
`;

/** Has the page every face before its first layout. */
export function loadType(fonts: FontFaceSet): Promise<void> {
  for (const [family, url, how] of FACES) fonts.add(new FontFace(family, `url("${url}") format("woff2")`, how));
  for (const { family, weight, like, wide, line } of LATE) {
    fonts.add(new FontFace(family, like.map((n) => `local("${n}")`).join(", "), { weight, sizeAdjust: share(wide), ascentOverride: share(line[0], wide), descentOverride: share(line[1], wide), lineGapOverride: "0%" } as FontFaceDescriptors));
  }
  return loadFaces(fonts, [`400 16px "${NAMES}"`, `400 16px "${WORDS}"`, `700 16px "${WORDS}"`]);
}
