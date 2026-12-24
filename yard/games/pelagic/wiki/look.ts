// The site of the wiki in the game's own colours and type (packages/wiki/src/site/look.ts): the green water her title page
// stands in, the deep green panels with a lime line that every screen has, and the pale card with its dark ink
// (client/skin.tsx). Every colour is the skin's.

import { readFileSync } from "node:fs";
import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { NAME_BOX, drawnName } from "../skin/name.ts";
import { p, water } from "../skin/palette.ts";
import { FACE } from "../skin/type.ts";

/** The game's typeface (client/faces.ts), carried in the site's own sheet. */
const face = (file: string, weight: string): string => `@font-face { font-family: Pelagic; src: url("data:font/woff2;base64,${readFileSync(new URL(`../client/fonts/${file}.woff2`, import.meta.url)).toString("base64")}") format("woff2"); font-weight: ${weight}; font-display: block; }`;

const words = { text: p.paper, head: p.glow, mark: p.leaf, soft: p.hunt };

export const LOOK: WikiLook = {
  page: { ...words, fill: water.blue.low, foot: p.ink, line: p.moss },
  box: { ...words, fill: p.ink, line: p.moss },
  card: { fill: p.paper, text: p.ink, head: p.ink, mark: p.wine, soft: p.scale, line: p.ink },
  foe: p.boss,
  rarity: { uncommon: { ink: p.plum, name: "plum" }, rare: { ink: p.cloak, name: "wine-red" } },
  behind: `radial-gradient(ellipse at 50% 100%, ${p.light} 0%, transparent 62%), linear-gradient(${water.blue.high}, ${water.blue.mid})`,
  shape: { card: "2 / 1", foe: "16 / 9" },
  name: { svg: drawnName(), shape: NAME_BOX.w / NAME_BOX.h },
  front: "maren",
  faces: { display: FACE, text: FACE, label: FACE },
  // The words of a card and the line under its picture end on no word alone, as in the game (client/skin.tsx).
  sheet: `${face("pelagic-plate", "100 640")}\n${face("pelagic-heavy", "650 900")}\n.cf-text, .cf-type { text-wrap: balance; }`,
};
