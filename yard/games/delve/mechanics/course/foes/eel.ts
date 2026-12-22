// The Lake Eel (2026-12-22): its Shock is one hit for each block of the longest unbroken stretch of her row.

import type { CourseState } from "../../types.ts";
import type { Foe, WorkDone } from "./foe.ts";

/** What the Shock hits for on each block, Regular and Hard: the number its line says, so content/hard.ts grows no more on it. */
export const SHOCK = [4, 8] as const;

/** The longest run of blocks that a card was laid on this Work or a thing of hers stands on, the one nearest Wren of two as long; null with neither. */
export function stretchOf(c: CourseState, laid: WorkDone["laid"]): { readonly from: number; readonly to: number } | null {
  const held = new Set([...laid, ...c.built.filter((b) => b.at >= 0)].flatMap((x) => Array.from({ length: x.width }, (_, i) => x.at + i)));
  let best: { from: number; to: number } | null = null;
  for (let from = 0; from < c.len; from++) {
    if (!held.has(from) || held.has(from - 1)) continue;
    let to = from;
    while (held.has(to + 1)) to++;
    if (best === null || to - from > best.to - best.from) best = { from, to };
  }
  return best;
}

export const eel: Foe = {
  says: (hard) => `Its shock runs the longest unbroken stretch of your row, ${SHOCK[hard ? 1 : 0]} for each block.`,
  more: [
    "A block counts if you laid a card on it this Work or something of yours stands on it, flat or not. A wide card counts each of its blocks.",
    "An empty block, a frozen one or a foe's stone breaks the stretch. With nothing laid and nothing standing there is no Shock.",
    "The Shock is one hit, so Rise and Ravenous add to it once. Two Lake Eels that shock in one turn each run the same stretch.",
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
  blow: (x, as) => (!as.flags.includes("stretch") || x.me.n === undefined ? as : { amount: as.amount * x.me.n, times: x.me.n === 0 ? 0 : as.times }),
  after: (x) => {
    delete x.me.n;
    delete x.me.from;
    delete x.me.to;
  },
};
