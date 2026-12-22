// Family `row`'s lines on a card's face (A3 r1; part P-neutral, 2026-12-12): one an op of mechanics/course/ops/row.ts, in
// glyphs and numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The arrows are table.tsx's: one
// for the next block, two for every block to the right; "↻" is once the Work is done.

import type { CourseOp, CourseTuning, Who } from "../../mechanics/types.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import { countGlyph } from "./counts.tsx";
import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

/** The foes a line names, after its number, as table.tsx's lines name them. */
const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}`, arrived: ` ${g("arrive")}` };
const NEXT = "→";
const AFTER = "↻";

/** One op of Pay Dirt's ops after the ore, as its line: a hit, Guard, a hit for a count, or one of this family's. */
function thenLine(op: CourseOp, tier: number, t: CourseTuning): string {
  switch (op.op) {
    case "hit":
      return `${g("hit")}${sizeAt(t, op.size, tier)}${WHO[op.who]}`;
    case "guard":
      return `${g("guard")}${sizeAt(t, op.size, tier)}`;
    case "hitPer":
      return `${g("hit")}${typeof op.per === "number" ? op.per : sizeAt(t, op.per, tier)}×${g(countGlyph(op.count))}${WHO[op.who]}`;
    default:
      return op.op in ROW_LINES ? (ROW_LINES[op.op as keyof typeof ROW_LINES] as (o: CourseOp, tier: number, t: CourseTuning) => string)(op, tier, t) : op.op;
  }
}

export const ROW_LINES: Lines<"again" | "acrossGap" | "drawNext" | "countLaid" | "keep" | "returnNext" | "hits" | "pull" | "thaw" | "halfGuard" | "doubleGuard" | "reachToWalls" | "oreOnFall" | "forgeFree" | "spendOre" | "mend" | "exhaustJunk"> = {
  // Everything standing fires once more once the Work is done.
  again: (op) => `${AFTER}${g("stands")}${g("work")}${(op.up ?? 0) === 0 ? "" : ` ${g("tier")}+${op.up}`}`,
  // An empty block, then the card past it fires twice, a tier up for each empty block.
  acrossGap: () => `${g("idle")}${NEXT}${g("twice")} ${g("tier")}+1/${g("idle")}`,
  drawNext: (op) => `+${op.n}${g("draw")}`,
  // Every fourth card laid to its right fires so many times.
  countLaid: (op) => `${op.every}${g("card")}→${g("twice")}×${op.times} →→`,
  keep: (op) => `${AFTER}${op.n}${g("card")}`,
  returnNext: () => `${AFTER}${g("card")} ${NEXT}`,
  hits: (op, tier, t) => `${g("hit")}${sizeAt(t, op.size, tier)}×${typeof op.times === "number" ? op.times : sizeAt(t, op.times, tier)}${WHO[op.who]}`,
  pull: () => `${g("far")}${NEXT}${g("front")}`,
  thaw: () => `${g("frozen")}0`,
  halfGuard: () => `${AFTER}${g("guard")}½`,
  doubleGuard: () => `${g("guard")}×2`,
  // A hit meets the walls, then Guard.
  reachToWalls: () => `${g("wall")}${NEXT}${g("guard")}`,
  oreOnFall: (op) => `${g("void")}+${op.n}${g("ore")}`,
  forgeFree: () => `${g("forge")}0${g("ore")}`,
  spendOre: (op, tier, t) => `-${op.n}${g("ore")}: ${op.then.map((x) => thenLine(x, tier, t)).join(" ")}`,
  mend: (op, tier, t) => `${g("health")}+${sizeAt(t, op.size, tier)}`,
  exhaustJunk: () => `${g("exhausted")}${g("card")}${NEXT}${g("draw")}`,
};
