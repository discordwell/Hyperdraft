// Lot Thirty-One (fights.md 52): while the lot is open a card you pitch pays what it costs you now, and shows that much
// as wilds. The hammer falls once, so what you pay over the price buys nothing else, but what you put on lot twelve first.

import type { CardUid, EncSim, StepKey } from "@yard/core";
import { faceOf, openSteps, playCost } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const lot = (es: EncSim) => openSteps(es.enc.progress).find((s) => s.key === (roomOf(es).rule!["lot"] as StepKey));

function pays(es: EncSim, card: CardUid): number {
  const face = faceOf(es.game, es.run, card);
  return face === null ? 0 : playCost(es, card, face);
}

export const lotRule: RoomRule = {
  id: "lot",
  symbolsOf: (es, _s, card, shows) => (lot(es) === undefined ? shows : Array.from({ length: pays(es, card) }, () => "wild" as const)),
  observe: (es) => (lot(es) === undefined ? null : { wild: true }),
  tries: (es, _s, pool, optionalFirst) => {
    const up = lot(es);
    const goal = up?.def.goals.find((g) => g.goal === "symbols");
    if (up === undefined || goal === undefined || goal.goal !== "symbols") return pool;
    const beside = es.enc.progress.optional;
    const room = goal.count - up.placed + (!optionalFirst || beside === null || beside.filled ? 0 : beside.def.goal.count - beside.placed);
    return { symbols: pool.symbols, wilds: Math.min(pool.wilds, room) };
  },
};
