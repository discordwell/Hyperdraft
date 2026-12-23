// Pelagic's typeface: Arima (Open Font License, fonts/Arima-OFL.txt), cut to the signs the game writes in three files
// (fonts/cut.py). A pen with a soft swell, as the ink line and the title's letters have it (the lead's order, 2026-12-23).
//
// Which weight stands where is the family's to say, not each word's. "Pelagic" is what stands on the dark plates and all the
// names: its words a little heavier than on paper, for pale on dark a pen's thin strokes look thinner, and its figures
// always the heavy ones, all of one width, for a fight is numbers. "Pelagic Paper" is a card's rules. Bold is one file for both.

import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import heavy from "./fonts/pelagic-heavy.woff2";
import paper from "./fonts/pelagic-paper.woff2";
import plate from "./fonts/pelagic-plate.woff2";

/**
 * `fontDisplay` is no word of the script's own FontFace: the page that stands before the script writes it into its rule
 * (packages/shell/node/early.ts), which would have a word shown in the device's face first and change under the player's eyes.
 */
type Cut = { readonly weight: string; readonly display: "block"; readonly fontDisplay: "block" };
const cut = (weight: string): Cut => ({ weight, display: "block", fontDisplay: "block" });
const [WORDS, STRONG] = [cut("100 640"), cut("650 900")];
const FACES: readonly (readonly [family: string, url: string, how: Cut])[] = [
  ["Pelagic", plate, WORDS],
  ["Pelagic", heavy, STRONG],
  ["Pelagic Paper", paper, WORDS],
  ["Pelagic Paper", heavy, STRONG],
];

/**
 * Has the page every face before its first layout. The page that stands before the script is written as the game is built
 * (SSR there): it carries the title's words in itself, 13 KB. Asked for as a file they came behind the script's parts,
 * three seconds after the buttons they stand on (80 KB/s, 2026-12-23).
 */
export async function loadType(fonts: FontFaceSet): Promise<void> {
  const first = import.meta.env.SSR ? (await import("./fonts/pelagic-plate.woff2?inline")).default : plate;
  for (const [family, url, how] of FACES) fonts.add(new FontFace(family, `url("${url === plate ? first : url}") format("woff2")`, how));
  return loadFaces(fonts, FACES.map(([family, , how]) => `${how === WORDS ? 400 : 700} 16px "${family}"`));
}
