// Family `lights`'s lines on a card's face (A3 r1; part P-lamplight): one an op of mechanics/course/ops/lights.ts, in
// glyphs (client/ops/line.tsx); the card's sentence is its tooltip.

import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

/** The next block, as table.tsx's lines mark it. */
const NEXT = "→";

export const LIGHTS_LINES: Lines<"spread" | "reveal" | "lampWalls"> = {
  // Cast the Light: the next card strikes all.
  spread: () => `${NEXT}${g("hit")} all`,
  // Night Eyes: every foe's move shows.
  reveal: () => `${g("act")} all`,
  // A4 r3 (LN468): Lamp Niche, a lamp on the wall on each side of it, and its health for each light lit.
  lampWalls: (op, tier, t) => `${g("wall")}${g("lamp")} +${sizeAt(t, op.size, tier)}×${g("lamp")} ←→`,
};
