// The game's colours in the ink dress, under the names the pages know them by (`theme.ts`): what was light on the dark is black ink
// now, what lay behind it is the paper.

import type { Skin } from "../../../../packages/shell/src/game.ts";
import { INKS } from "./inks.ts";
import caps from "./letters/caps.woff2";
import capsNow from "./letters/caps.woff2?inline";
import hand from "./letters/hand.woff2";
import handNow from "./letters/hand.woff2?inline";

const { black, red, blue, paper } = INKS, SOFT = "#514a57", PALE = "#fffaf0", EDGE = "#8f8590";
export const INKED: Readonly<Record<string, string>> = {
  abyss: paper, dusk: paper, deep: paper, tide: "#efe0c2", shoal: SOFT, fog: EDGE, night: paper, panel: paper, raised: PALE,
  chalk: black, bone: black, linen: EDGE, ash: EDGE, ink: black, faded: SOFT, white: black,
  wine: blue, plum: black, rose: SOFT, flesh: black, skin: "#f0dfc2", teal: blue, lagoon: blue, steel: black, gun: SOFT, sheen: SOFT,
  lamp: blue, city: "#e3b23c", plus: blue, cold: blue, gain: blue, hurt: red, blood: red, cost: red, heat: red,
};
/** The faces the dress is written in. All of a page waits for them, as for the others. */
export const INK_FACES = [["Hold Fast Caps", caps], ["Hold Fast Hand", hand]] as const;
/** The same written into the page by the build, for the title before its script (`first/first.tsx`). Only asked for there. */
export const INK_NOW = [["Hold Fast Caps", capsNow], ["Hold Fast Hand", handNow]] as const;
export const INK_FAMILIES = { display: '"Hold Fast Caps", "Hold Fast Hand", sans-serif', body: '"Hold Fast Hand", sans-serif', mono: "Menlo, Consolas, monospace" } as const;
export const INK_TOKENS = {
  ink: black, paper, onPaper: black, ground: paper, line: black, shadow: "#00000000", focus: blue,
  hot: { fill: PALE, text: black }, button: { fill: paper, text: black, frame: black }, tip: { fill: PALE, text: black }, chip: { fill: PALE, text: black, frame: black },
  plate: { fill: paper, text: black, frame: black, trough: "#e9dabd", back: "#e9dabd", health: { hero: red, enemy: black, boss: black } },
  card: { fill: PALE, text: black, frame: black, back: { fill: blue, text: PALE }, rarity: { starter: EDGE, common: EDGE, uncommon: blue, rare: red, special: black } },
  stage: { keyline: black, flash: PALE, pool: paper, dark: paper, rim: PALE, shade: "#e9dabd" },
} satisfies Skin["tokens"];
