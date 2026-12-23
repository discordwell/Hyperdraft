// The Toll on Hill Road (fights.md 66): your spend opens one gate a turn, however much you pitch at it, and what a card
// fills by itself opens the next ones too, which is what a deck of Fills is for. At each gate the man behind the bars
// takes the dearest card in your hand in place of his price. The card he would take is marked in the hand.

import type { EncSim, Json } from "@yard/core";
import { answerOf, answeringCards, openSteps } from "@yard/core";
import type { RoomRule } from "../rule.ts";

/** What a card gone for good is worth to a test player, in health. */
const A_CARD = 10;

/** The card that would do in place of the gold, where somebody is asking for it now. */
function wanted(es: EncSim): Json {
  const asks = es.enc.enemies.flatMap((e) => {
    const a = answerOf(es, e);
    return a === null || !("gold" in a) ? [] : answeringCards(es, a);
  });
  return { marked: asks.length === 0 ? null : { cards: asks, says: "He'd take this" } };
}

export const gatesRule: RoomRule = {
  id: "gates",
  tries: (es, _s, pool) => {
    const gate = openSteps(es.enc.progress)[0];
    const goal = gate?.def.goals.find((g) => g.goal === "symbols");
    if (gate === undefined || goal === undefined || goal.goal !== "symbols") return pool;
    const fit = pool.symbols.filter((x) => goal.accepts.includes(x)).slice(0, goal.count - gate.placed);
    return { symbols: fit, wilds: Math.min(pool.wilds, goal.count - gate.placed - fit.length) };
  },
  carries: true,
  value: (es) => -A_CARD * (es.enc.taken ?? []).filter((t) => t.keeps === true).length,
  observe: (es) => ({ ...(wanted(es) as object), wild: true }),
};
