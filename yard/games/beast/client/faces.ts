// The Beast's two typefaces, each cut to the signs the game writes (fonts/cut.py; Open Font License, its text beside them).
// "Beast Loud" is what is read at a glance: names, numbers, plates, buttons, always in capitals. "Beast Plain" is every
// sentence, and its bold a word in one that matters. The game has no third (as asked, 2026-12-24).

import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import loud from "./fonts/beast-loud.woff2";
import bold from "./fonts/beast-plain-bold.woff2";
import plain from "./fonts/beast-plain.woff2";
import { LINE } from "./fonts/widths.ts";
import type { Cut } from "./letters.ts";
import { LOUD, TRACK, meanOf } from "./letters.ts";

/** `fontDisplay` is for the page that stands before the script, which writes it into its rule (packages/shell/node/early.ts). */
type How = { readonly weight: string; readonly display: FontDisplay; readonly fontDisplay: FontDisplay };
const how = (weight: string, display: FontDisplay): How => ({ weight, display, fontDisplay: display });
/**
 * That page carries the two faces its title is written in, for as files they came after the title. Regression (2026-12-24):
 * the plain one came 0.8 s later on a line of 3 Mbit/s, and its first sentence broke at another word, though the device's
 * own face stood in for it, made as wide and as high (`STAND_INS`). The bold is asked for with the page.
 */
const [first, words] = import.meta.env.SSR ? [(await import("./fonts/beast-loud.woff2?inline")).default, (await import("./fonts/beast-plain.woff2?inline")).default] : [loud, plain];
const FILES: readonly (readonly [family: string, url: string, how: How])[] = [
  ["Beast Loud", first, how("100 900", "block")],
  ["Beast Plain", words, how("100 640", import.meta.env.SSR ? "block" : "swap")],
  ["Beast Plain", bold, how("650 900", "swap")],
];

export const FACES = {
  display: LOUD,
  body: '"Beast Plain", "Beast Plain Stand-in", sans-serif',
  mono: '"Beast Plain", "Beast Plain Stand-in", sans-serif',
  // Said by itself: a card in the hand lies in a button, whose letters are the loud ones.
  card: '"Beast Plain", "Beast Plain Stand-in", sans-serif',
} as const;

/** Arial's mean letter over the words `meanOf` is taken from, as a share of its size: its regular, its bold, its bold in capitals. */
const ARIAL = { plain: 0.4469, bold: 0.4777, loud: 0.59 } as const;
const standIn = (family: string, cut: Cut, weight: string, local: readonly string[]): string => {
  const as = (meanOf(cut) - (cut === "loud" ? TRACK : 0)) / ARIAL[cut], [over, under] = LINE[cut];
  const share = (n: number): string => `${(100 * n).toFixed(1)}%`;
  return `@font-face { font-family: "${family}"; font-weight: ${weight}; src: ${local.map((x) => `local("${x}")`).join(", ")}; size-adjust: ${share(as)}; ascent-override: ${share(over / 1000 / as)}; descent-override: ${share(under / 1000 / as)}; line-gap-override: 0%; }`;
};
const [REGULAR, BOLD] = [["Arial", "Helvetica", "Roboto", "Liberation Sans"], ["Arial Bold", "Arial-BoldMT", "Helvetica Bold", "Helvetica-Bold", "Roboto Bold", "Roboto-Bold", "Liberation Sans Bold"]] as const;
/** The device's own face under each of the two, for as long as a file is on its way. */
export const STAND_INS = [standIn("Beast Loud Stand-in", "loud", "100 900", BOLD), standIn("Beast Plain Stand-in", "plain", "100 640", REGULAR), standIn("Beast Plain Stand-in", "bold", "650 900", BOLD)].join(" ");

/** Has the page every face before its first layout. */
export function loadType(fonts: FontFaceSet): Promise<void> {
  for (const [family, url, of] of FILES) fonts.add(new FontFace(family, `url("${url}") format("woff2")`, of));
  return loadFaces(fonts, ['400 16px "Beast Loud"', '400 16px "Beast Plain"', '700 16px "Beast Plain"']);
}
