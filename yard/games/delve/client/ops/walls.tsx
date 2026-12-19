// Family `walls`'s lines on a card's face (A3 r1; part P-mason): one an op of mechanics/course/ops/walls.ts, in glyphs and
// numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The arrows are table.tsx's: one for the
// next block, two for every block to the right.

import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

const NEXT = "→";
const RIGHT = "→→";

export const WALLS_LINES: Lines<"mendWalls" | "guardFrom" | "unbatter" | "rebuild" | "refire"> = {
  // Each wall it reaches gains its number: "+5 →→" to the right, "+5 all" on every wall; "own" draws the wall's own gain.
  mendWalls: (op, tier, t) => {
    const n = op.size === "own" ? g("wall") : `${sizeAt(t, op.size, tier)}`;
    return `${g("wall")}+${n} ${op.at === "all" ? "all" : op.at === "next" ? NEXT : RIGHT}`;
  },
  // Guard as much as the front wall's health.
  guardFrom: () => `${g("guard")}=${g("wall")}`,
  // A battering hit on the walls to its right lands as a plain hit.
  unbatter: () => `${g("batter")}→${g("hit")} ${RIGHT}`,
  // A wall from the discard pile stands on the next block.
  rebuild: () => `${g("discard")}→${g("wall")} ${NEXT}`,
  // Every wall to its right fires twice this Work.
  refire: () => `${g("twice")}${g("wall")} ${RIGHT}`,
};
