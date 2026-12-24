// The site of the wiki in the game's own colours and type (packages/wiki/src/site/look.ts): the green water her title page
// stands in, the deep green panels with a lime line that every screen has, and the pale card with its dark ink
// (client/skin.tsx). Every colour is the skin's.

import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { NAME_BOX, drawnName } from "../skin/name.ts";
import { p, water } from "../skin/palette.ts";

const FACE = "system-ui, sans-serif";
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
};
