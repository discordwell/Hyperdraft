// Family `stones`'s lines on a card's face (A3 r1; part P-cairn): one an op of mechanics/course/ops/stones.ts, drawn in
// glyphs and numbers (client/ops/line.tsx).

import { rise } from "../../mechanics/course/ops/counts.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { THEN, WHO, g } from "./line.tsx";

export const STONES_LINES: Lines<"cairnfall" | "heap" | "cap"> = {
  // Heaped Cairn and Capstone (2026-12-24): what is laid on it goes and it counts one more; the Cairn goes beside the blocks.
  heap: () => `${g("card")}→${g("exhausted")} +1${g("cairn")}`,
  cap: (op) => `${g("cairn")}→${g("stands")}${op.up === 0 ? "" : ` ${g("tier")}+${op.up}`}`,
  // Landslide: the Cairns knocked down, then its hit and how many it makes with one, two and three Cairns (rise(c)), as
  // Drive Home's line says its own (table.tsx `opLine`): each is a hit apart, never one of their sum (2026-12-22).
  cairnfall: (op, tier, t) => `${g("topple")}${g("cairn")}${THEN}${g("hit")}${sizeAt(t, op.size, tier)}×${[1, 2, 3].map(rise).join("/")}${g("cairn")}${WHO[op.who]}`,
};
