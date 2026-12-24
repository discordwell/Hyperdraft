// Smoke Over Tar Street (fights.md 6): the smoke gets thicker. It takes one card from your first draw and one more from
// each draw after it, until the case's step `opens` lets it out; from then on you draw all you ever did.

import type { EncSim, Json } from "@yard/core";
import { drawBeforeRoom } from "@yard/core";
import type { RoomRule } from "../rule.ts";
import { keep, roomOf } from "../rule.ts";

/** However thick it is, you can still see this many. */
const LEAST = 2;
const OUT = "out";

/** What the smoke leaves of a draw this turn. */
const leaves = (es: EncSim, draw: number): number => Math.min(draw, Math.max(LEAST, draw - es.enc.turn));

export const smokeRule: RoomRule<Json> = {
  id: "the_smoke",
  draw: (es, s, chassis) => (s === OUT ? chassis : leaves(es, chassis)),
  stepFilled: (es, _s, step) => {
    if (step === roomOf(es).rule?.["opens"]) keep(es, OUT);
  },
  // Regression (2026-12-24, a first player): 4 cards and then 3, under a sign that stood at 1 fewer.
  observe: (es, s) => {
    if (s === OUT) return { short: "The smoke is out", sign: { off: true } };
    const takes = drawBeforeRoom(es) - leaves(es, drawBeforeRoom(es));
    return { short: `${takes} ${takes === 1 ? "card" : "cards"} fewer this turn`, sign: { n: `\u2212${takes}` } };
  },
};
