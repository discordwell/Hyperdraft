// The Undertaker (fights.md 55): on Hard the first thing he nails up is the best card you have left in your hand as the
// turn ends. The box gives it back. You see which it is all turn, and can play it or spend it instead.

import type { CardUid, EncSim, EnemyState } from "@yard/core";
import { actionDef, dearestFirst, defOf, enemyDef, opsIn, takeCard } from "@yard/core";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { worth } from "./wake.ts";

const EV = "boxed";

/** Your hand, the best first: the rarer, then the better made, then the dearer. */
const best = (es: EncSim): CardUid[] => dearestFirst(es).sort((a, b) => worth(es, b) - worth(es, a));

/** Whether what he shows he is about to do puts a card in the box. */
const boxes = (es: EncSim, e: EnemyState): boolean =>
  e.intent !== null && !e.intent.hesitate && opsIn(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect).some((op) => op.op === "mech" && op.ev === EV);

/** `s` is the card he has his eye on once your turn is over and your hand is put away. */
export const boxedRule: RoomRule<CardUid | null> = {
  id: "boxed",
  hooks: { turnEnd: (es) => keep(es, es.enc.enemies.some((e) => boxes(es, e)) ? (best(es)[0] ?? null) : null) },
  // The hand in the order he would take it, so a screen can mark the first that is not already going to the pitch.
  observe: (es) => {
    const him = es.enc.enemies.find((e) => boxes(es, e));
    const cards = best(es);
    return { wants: him === undefined ? null : { by: him.uid, cards }, first: him === undefined || cards[0] === undefined ? null : `${defOf(es.game, es.run, cards[0]).name}${(es.run.deck[cards[0]]?.tier ?? 0) > 0 ? "+" : ""}` };
  },
  narrate: (now) => { const { first } = now as { readonly first: string | null }; return first === null ? [] : [`In his box as the turn ends: ${first}, the best card in your hand.`]; },
  hears: {
    [EV]: {
      apply: (es, card, _n, by) => { if (card !== null && by !== null) takeCard(es, card, by); },
      now: (es, card) => ((es.enc.phase === "player" ? best(es)[0] : card) == null ? 0 : 1),
      text: (n) => (n === 0 ? "no card is left in your hand to go in the box" : "the best card left in your hand goes in the box"),
    },
  },
};
