// Bread over the Wall (fights.md 44): the loaves in your coat take up the hand. You draw up to a full one, bread
// included, and a loaf stays until it is thrown (its own Spent, a deed of the step) or the man on the gate has it.

import type { CardId, CardUid, EncSim, EnemyId, StepKey } from "@yard/core";
import { caseDef, enemyByUid, lendToHand, takeCard } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The loaf, how many are in your coat, who takes one each time he acts, and the step after which you may go. */
type Data = { readonly loaf: CardId; readonly loaves: number; readonly guard: EnemyId; readonly go: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const inHand = (es: EncSim): readonly CardUid[] => {
  const { loaf } = dataOf(es);
  return es.enc.piles.hand.filter((h) => es.run.deck[h.uid]?.card === loaf).map((h) => h.uid);
};

/** What a loaf still in the coat is worth less to a test player, in health: it takes a card's place. */
const HELD = 3;

export const breadRule: RoomRule = {
  id: "bread",
  // The first hand comes with the whole coat beside it, as far as a hand holds.
  draw: (es, _s, chassis) => (es.enc.turn <= 1 ? Math.min(chassis, es.game.content.economy.handCap - dataOf(es).loaves) : Math.max(0, chassis - inHand(es).length)),
  keepsHand: inHand,
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn === 1) es.enc.progress.optional = null;
    },
    afterDraw: (es) => {
      if (es.enc.turn === 1) for (let i = dataOf(es).loaves; i > 0; i--) lendToHand(es, dataOf(es).loaf);
    },
  },
  stepFilled: (es, _s, step) => {
    const def = caseDef(es.game.content, es.enc.caseId).optional;
    if (step === dataOf(es).go && def !== null) es.enc.progress.optional = { def, placed: 0, filled: false };
  },
  foes: {
    acted: (es, _s, foe) => {
      const loaf = inHand(es)[0];
      if (loaf !== undefined && enemyByUid(es, foe)?.enemy === dataOf(es).guard) takeCard(es, loaf, foe);
    },
  },
  value: (es) => -HELD * inHand(es).length,
};
