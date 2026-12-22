// Family `stones`'s lines on a card's face (A3 r1; part P-cairn): one an op of mechanics/course/ops/stones.ts, drawn in
// glyphs and numbers (client/ops/line.tsx).

import { rise } from "../../mechanics/course/ops/counts.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Who } from "../../mechanics/types.ts";
import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

/** The foes a line names after its number, as the course's own lines draw them (table.tsx `opLine`). */
const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}`, arrived: ` ${g("arrive")}` };

export const STONES_LINES: Lines<"cairnfall"> = {
  // Landslide: the Cairns knocked down, then what each foe it names takes in all with one, two and three Cairns (rise(c)
  // hits of its size). The Cairn's mark stands by what is knocked down alone: said after the totals too, it made the
  // group 98 px wide in the 86 of a card in Tansy's list, cut at both sides (2026-12-22).
  cairnfall: (op, tier, t) => `${g("topple")}${g("cairn")} ${g("hit")}${[1, 2, 3].map((c) => rise(c) * sizeAt(t, op.size, tier)).join("/")}${WHO[op.who]}`,
};
