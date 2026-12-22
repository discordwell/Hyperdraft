// Family `stones`'s lines on a card's face (A3 r1; part P-cairn): one an op of mechanics/course/ops/stones.ts, drawn in
// glyphs and numbers (client/ops/line.tsx).

import { rise } from "../../mechanics/course/ops/counts.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Who } from "../../mechanics/types.ts";
import type { Lines } from "./line.tsx";
import { THEN, g } from "./line.tsx";

/** The foes a line names after its number, as the course's own lines draw them (table.tsx `opLine`). */
const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}`, arrived: ` ${g("arrive")}` };

export const STONES_LINES: Lines<"cairnfall"> = {
  // Landslide: the Cairns knocked down, then what each foe it names takes in all with one, two and three Cairns (rise(c)
  // hits of its size). Two acts, so a line may break between them (`THEN`); and the Cairn's mark once, by what falls.
  cairnfall: (op, tier, t) => `${g("topple")}${g("cairn")}${THEN}${g("hit")}${[1, 2, 3].map((c) => rise(c) * sizeAt(t, op.size, tier)).join("/")}${WHO[op.who]}`,
};
