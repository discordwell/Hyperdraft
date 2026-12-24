// The bosses with no paintings yet, each a dark cut-out of its own drawn in code: the kept style's one plum line and its
// night's flat inks (folk.tsx has the pen), right in outline and proportions, facing left, with one light in it that says
// which one it is. `idle` is all it needs; `attack` as it strikes and `hit` as it is struck are drawn as `idle` where it
// has none, and it goes down in its `hit` (rail/falls.ts `fallOf`). How large it stands and what it goes on is its own
// row's (content/foes/rows.ts `stands`); its feet, wheels or keel are on the drawing's foot, and one in the sky has the
// height it hangs at under it.
//
// A drawing here is served in the paintings' places (art.tsx `FILES`), so a painting `char.<foe>.idle` in the art run
// takes them all, with no other change; the entry here is then dead and goes.

import { DRAW } from "./skin.tsx";
import { dot, oval, shape } from "./folk.tsx";

/** A foe's drawings, SVG shapes in a box `w` by `h`. */
export type CutOut = { readonly w: number; readonly h: number; readonly idle: string; readonly attack?: string; readonly hit?: string };

/** By the foe's key. */
const boat = (hit: boolean): string => shape("M10 170 30 205 330 205 352 168Z", DRAW.ironDeep) + shape(`M40 ${hit ? 130 : 120}H300V170H40Z`, DRAW.steel) + shape("M70 85H270V120H70Z", DRAW.ironDeep) + shape("M95 20h22v65h-22zM140 20h22v65h-22z", DRAW.ironDeep) + oval(312, 150, 40, 44, DRAW.steel) + dot(214, 102, 11, DRAW.lamp);
export const CUT_OUTS: Readonly<Record<string, CutOut>> = {
  spare: { w: 360, h: 212, idle: boat(false), hit: boat(true) },
  second_spare: { w: 220, h: 330, idle: oval(110, 105, 100, 100, DRAW.steel) + dot(76, 88, 12, DRAW.lamp) },
};

/** A pose's picture, as an address the page and the stage load. */
export const cutOutUrl = (c: CutOut, body: string): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}" viewBox="0 0 ${c.w} ${c.h}">${body}</svg>`)}`;
