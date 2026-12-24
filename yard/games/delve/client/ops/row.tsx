// Family `row`'s lines on a card's face (A3 r1; part P-neutral, 2026-12-12): one an op of mechanics/course/ops/row.ts, in
// glyphs and numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The arrows are table.tsx's: one
// for the next block, two for every block to the right; "↻" is once the Work is done.

import type { CourseOp, CourseTuning } from "../../mechanics/types.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import { countGlyph } from "./counts.tsx";
import type { Lines } from "./line.tsx";
import { REACH, WHO, g } from "./line.tsx";

const NEXT = "→";
export const AFTER = "↻";
/** On the last card of the row. */
const LAST = "→|";
/** The tiers a card gives beside what it does; nothing for none. */
const lift = (n: number): string => (n === 0 ? "" : ` ${g("tier")}+${n}`);

/** One op of Throw Ore's ops after the ore, as its line: a hit, Guard, a hit for a count, or one of this family's. */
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

export const ROW_LINES: Lines<"again" | "acrossGap" | "climb" | "sand" | "fireHand" | "drawNext" | "blockTimes" | "keep" | "returnNext" | "hits" | "pull" | "thaw" | "halfGuard" | "hunker" | "balance" | "reachToWalls" | "oreOnFall" | "forgeFree" | "spendOre" | "mend" | "exhaustJunk" | "lastJob" | "pair" | "burnBlock" | "roll"> = {
  // Everything standing fires once more once the Work is done.
  again: (op) => `${AFTER}${g("stands")}${g("work")}${(op.up ?? 0) === 0 ? "" : ` ${g("tier")}+${op.up}`}`,
  // It fires again for each empty block.
  acrossGap: (op) => `${g("twice")}×${g("idle")}${lift(op.up)}`,
  // None, one and two tiers for the cards to the right in turn, and so on, with one arrow, or it stood too small to read; and more on the last.
  climb: (op) => `${g("tier")}+0/1/2${NEXT}${op.last === 0 ? "" : ` ${g("tier")}+${op.last}${LAST}`}`,
  // An empty block gives the card laid there next turn its tiers.
  sand: (op) => `${g("idle")}${AFTER}${g("tier")}+${op.n}`,
  // The cards of the hand hit, one a light, once the Work is done.
  fireHand: (op) => `${AFTER}${g("card")}${g("hit")}×${g("lamp")}${lift(op.up)}`,
  drawNext: (op) => `+${op.n}${g("draw")}`,
  // What lies on one block of the course fires so many times.
  blockTimes: (op) => `${g("width")}${op.block} ${g("twice")}×${op.times}${op.up === 0 ? "" : ` ${g("tier")}+${op.up}`}`,
  keep: (op) => `${AFTER}${op.n}${g("card")} ${g("tier")}+1`,
  returnNext: (op) => `${AFTER}${g("card")} ${REACH[op.at]}`,
  hits: (op, tier, t) => `${g("hit")}${sizeAt(t, op.size, tier)}×${typeof op.times === "number" ? op.times : sizeAt(t, op.times, tier)}${WHO[op.who]}`,
  pull: () => `${g("far")}${NEXT}${g("front")}`,
  thaw: () => `${g("frozen")}0`,
  halfGuard: () => `${AFTER}${g("guard")}½`,
  // So much Guard a block for the cards laid to its right.
  hunker: (op, tier, t) => `${g("guard")}${sizeAt(t, op.size, tier)}×${g("width")} →→`,
  // A hit in each Work that finds as many cards left as right.
  balance: (op, tier, t) => `${g("balance")} ${g("hit")}${sizeAt(t, op.size, tier)}${WHO[op.who]}`,
  // A hit meets the walls, then Guard, and the Guard left hits.
  reachToWalls: () => `${g("wall")}${NEXT}${g("guard")}${NEXT}${g("hit")}`,
  oreOnFall: (op) => `${g("void")}+${op.n}${g("ore")}`,
  forgeFree: () => `${g("forge")}0${g("ore")}`,
  spendOre: (op, tier, t) => `-${op.n}${g("ore")}: ${op.then.map((x) => thenLine(x, tier, t)).join(" ")}`,
  // At most this much of what last turn took.
  mend: (op, tier, t) => `${g("health")}≤${sizeAt(t, op.size, tier)}`,
  exhaustJunk: () => `${g("exhausted")}${g("card")}`,
  // What it lies on fires so many times, and falls.
  lastJob: (op) => `${g("stands")}${g("twice")}×${op.n} ${AFTER}${g("exhausted")}`,
  // The one card on both sides of it fires so many times more.
  pair: (op) => `←${g("card")}→ ${g("twice")}+${op.n}`,
  // No hit reaches her, each foe that tries is hit, and the block is gone.
  burnBlock: (op, tier, t) => `${g("front")}→${g("hit")}${sizeAt(t, op.size, tier)} ${AFTER}${g("idle")}-1`,
  // It rolls a block on each turn, and off the end hits every foe for each.
  roll: (op, tier, t) => `${g("idle")}→ ${g("hit")}${sizeAt(t, op.per, tier)}×${g("idle")}${WHO.every}`,
};
