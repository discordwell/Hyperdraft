// Ten Cards (fights.md 73): the hand you wake with is the fight. All of the case's cards come on the first turn, what you
// do not spend stays, and nothing is drawn again. With the man on the lid put down, the nails come easier.

import type { EncSim, EnemyId, StepKey } from "@yard/core";
import { effectiveSymbols, enemyByUid } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: the cards in the hand, who sits on the lid, and the step that asks `less` once he is down. */
type Numbers = { readonly cards: number; readonly lid: EnemyId; readonly nails: StepKey; readonly less: number };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** What a symbol still in the hand is worth to a test player, in health: there will be no other. */
const HELD = 4;

export const tenCardsRule: RoomRule = {
  id: "ten_cards",
  draw: (es) => (es.enc.turn <= 1 ? numbers(es).cards : 0),
  keepsHand: (es) => es.enc.piles.hand.map((h) => h.uid),
  value: (es) => HELD * es.enc.piles.hand.reduce((n, h) => n + effectiveSymbols(es, h.uid).length, 0),
  foes: {
    // He is the only one there is, and he does not get up.
    gone: (es) => {
      const { nails, less } = numbers(es);
      rewriteStep(es, { step: "key", key: nails }, { grow: -less }, null);
    },
    traits: (es, _s, foe) => (enemyByUid(es, foe)?.enemy === numbers(es).lid ? [{ id: "on_the_lid", name: "Sits on the lid", n: -numbers(es).less, says: `Put him down, and the nails ask ${numbers(es).less} less.` }] : []),
  },
};
