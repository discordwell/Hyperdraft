// Family `walls`'s lines on a card's face (A3 r1; part P-mason): one an op of mechanics/course/ops/walls.ts, in glyphs and
// numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The arrows are table.tsx's: one for the
// next block, two for every block to the right.

import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { REACH, THEN, g } from "./line.tsx";

export const WALLS_LINES: Lines<"mendWalls" | "robWalls" | "unbatter" | "hitBack" | "strikeOff" | "rebuild" | "stagger" | "packWalls"> = {
  // Each wall it reaches gains its number: "+5 →→" to the right, "+5 all" on every wall.
  mendWalls: (op, tier, t) => `${g("wall")}+${sizeAt(t, op.size, tier)} ${op.at === "all" ? "all" : REACH[op.at]}`,
  // Every wall gives half its health, and one hit for its number and all of it.
  robWalls: (op, tier, t) => `${g("wall")}-½ ${g("hit")}${sizeAt(t, op.size, tier)}+½${g("wall")}`,
  // A battering hit and one that reaches past walls meet the walls to its right as a plain hit.
  unbatter: (op) => `${g("batter")}${g("reach")}→${g("wall")} ${REACH[op.at]}`,
  // A hit on a wall to its right is hit back.
  hitBack: (op, tier, t) => `${g("wall")}→${g("hit")}${sizeAt(t, op.size, tier)} ${REACH[op.at]}`,
  // A card beside it that hits has it hit for its health, and half of that is gone.
  strikeOff: () => `${g("hit")}→${g("wall")}${g("hit")} -½`,
  // The wall to its left is thrown at the front foe; what falls comes back to the hand, tiers higher.
  rebuild: (op) => `←${g("topple")}${g("hit")}${THEN}${g("discard")}→${g("card")} ${g("tier")}+${op.n}`,
  // Each wall gains the wall before it, and its number.
  stagger: (op, tier, t) => `${g("wall")}+${g("wall")}+${sizeAt(t, op.size, tier)} ${REACH.right}`,
  // A foe's hit gives a wall its health, so many times.
  packWalls: (op) => `${g("hit")}→${g("wall")}+${op.n === 1 ? "" : `×${op.n}`}`,
};
