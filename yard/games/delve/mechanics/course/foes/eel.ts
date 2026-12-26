// The Lake Eel (2026-12-22): its Shock is one hit for each block of the longest unbroken stretch of her row.

import { rulesBlow } from "../../../content/hard.ts";
import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { CourseState, LaidAt } from "../../types.ts";
import type { Foe, WorkDone } from "./foe.ts";

/**
 * What the Shock hits for on each block, Regular and Hard: the number its line says, so content/hard.ts grows no more on it.
 * 6 on Hard since 2026-12-23: at 8 a full row took 40 at once, and Out of the Lake took 34 of 70 from the strongest player in thirty whole
 * runs and ended two that came in with all 70.
 */
export const SHOCK = rulesBlow(4, 6);

/**
 * What it hits for on each block in a harder fight on Hard: The Thing in the Lake, whose noise wakes it. 2026-12-23, as asked ("give the
 * hard fight its 8 back, the ordinary rooms keep 6"): with 6 there too that room went from 25.7 health to 11.6 for the strongest player.
 */
export const SHOCK_HARDER = 8;

/** The blocks a card or a thing lies on. */
const blocksOf = (x: LaidAt): readonly number[] => Array.from({ length: x.width }, (_, i) => x.at + i);

/** The longest run of blocks that a card was laid on this Work or a thing of hers stands on, the one nearest Wren of two as long; null with neither. */
export function stretchOf(c: CourseState, laid: WorkDone["laid"]): { readonly from: number; readonly to: number } | null {
  const held = new Set([...laid, ...c.built.filter((b) => b.at >= 0)].flatMap(blocksOf));
  let best: { from: number; to: number } | null = null;
  for (let from = 0; from < c.len; from++) {
    if (!held.has(from) || held.has(from - 1)) continue;
    let to = from;
    while (held.has(to + 1)) to++;
    if (best === null || to - from > best.to - best.from) best = { from, to };
  }
  return best;
}

/** What one block of its stretch costs in this fight, before Rise and Ravenous. */
export const eachBlock = (es: EncSim): number => (es.run.difficulty !== "hard" ? SHOCK[0] : es.enc.tier === "elite" ? SHOCK_HARDER : SHOCK[1]);

/**
 * The blocks its Shock runs: as this Work counted them, else what stands now, for a sign read a turn ahead. Regression (2026-12-24): one just
 * in read "Shock 9 for each block", its Ravenous on every block of it, and over three standing walls it struck for 21.
 */
export const blocksRun = (c: CourseState, n: number | undefined): number => {
  if (n !== undefined) return n;
  const run = stretchOf(c, []);
  return run === null ? 0 : run.to - run.from + 1;
};

/** Its words while nothing is counted and nothing stands: the sign's number is what one block costs, with Rise and Ravenous in it once. */
export const shockWords = (es: EncSim): string => `for one block, ${eachBlock(es)} for each more of your longest unbroken stretch`;

export const eel: Foe = {
  says: (hard) => `Its shock runs your row's longest unbroken stretch, ${SHOCK[hard ? 1 : 0]} a block${hard ? ` (${SHOCK_HARDER} in a harder fight)` : ""}.`,
  // What a block of it costs is the number of its sign in the row of its moves.
  brief: () => "Its shock runs your row's longest unbroken stretch.",
  more: [
    "A block counts if you laid a card on it this Work or something of yours is on it, a wall that is down too. A wide card counts each of its blocks.",
    "An empty block, a frozen one or a foe's stone breaks the stretch. With nothing laid and nothing standing there is no Shock.",
    "The Shock is one hit, so Rise and Ravenous add to it once. Two Lake Eels that shock in one turn each run the same stretch.",
    "In The Flooded Stair on Hard the Shock goes past your walls, and the blocks they stand on count as ever.",
    "Of two who open a fight together the second opens on Bite or on Coil, so one of them shocks each turn.",
  ],
  counted: (x, done) => {
    if (x.move !== "Shock") return;
    const run = stretchOf(x.c, done.laid);
    x.me.n = run === null ? 0 : run.to - run.from + 1;
    if (run === null) return;
    Object.assign(x.me, run);
    x.sign("stretch", { block: run.from, to: run.to }, x.lands());
  },
  blow: (x, as) => {
    if (!as.flags.includes("stretch")) return as;
    const n = blocksRun(x.c, x.me.n);
    // Its Work has counted none, so there is no Shock; not counted yet, it says what one block costs.
    if (n === 0) return { amount: eachBlock(x.es), times: x.me.n === undefined ? as.times : 0 };
    return { amount: eachBlock(x.es) * n, times: as.times };
  },
  after: (x) => {
    delete x.me.n;
    delete x.me.from;
    delete x.me.to;
  },
};
