// Family `stones`'s lines on a card's face (A3 r1; part P-cairn): one an op of mechanics/course/ops/stones.ts, drawn in
// glyphs and numbers (client/ops/line.tsx).

import { rise } from "../../mechanics/course/ops/counts.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Who } from "../../mechanics/types.ts";
import type { Lines } from "./line.tsx";
import { BREAK, g } from "./line.tsx";

/** The foes a line names after its number, as the course's own lines draw them (table.tsx `opLine`). */
const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}`, arrived: ` ${g("arrive")}` };

export const STONES_LINES: Lines<"cairnfall"> = {
  // Landslide: the Cairns knocked down, then its hit and how many it makes with one, two and three Cairns (rise(c)), as
  // Drive Home's line says its own (table.tsx `opLine`): each is a hit apart, never one of their sum (2026-12-22).
  cairnfall: (op, tier, t) => `${g("topple")}${g("cairn")}${BREAK}${g("hit")}${sizeAt(t, op.size, tier)}×${[1, 2, 3].map(rise).join("/")}${g("cairn")}${WHO[op.who]}`,
};
