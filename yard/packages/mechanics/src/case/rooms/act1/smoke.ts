// Smoke Over Tar Street (fights.md 6): the smoke gets thicker. It takes one card from your first draw and one more from
// each draw after it, until the case's step `opens` lets it out; from then on you draw all you ever did.

import type { EncSim, Json } from "@yard/core";
import type { RoomRule } from "../rule.ts";
import { keep, roomOf } from "../rule.ts";

/** However thick it is, you can still see this many. */
const LEAST = 2;
const OUT = "out";

export const smokeRule: RoomRule<Json> = {
  id: "the_smoke",
  draw: (es: EncSim, s, chassis) => (s === OUT ? chassis : Math.min(chassis, Math.max(LEAST, chassis - es.enc.turn))),
  stepFilled: (es, _s, step) => {
    if (step === roomOf(es).rule?.["opens"]) keep(es, OUT);
  },
  observe: (_es, s) => (s === OUT ? { short: "The smoke is out", sign: { off: true } } : {}),
};
