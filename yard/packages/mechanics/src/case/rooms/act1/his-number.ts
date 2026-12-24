// The Back Room at Dunphy's (fights.md 9): what you don't use is your poker hand. As your turn ends, the cards still in
// your hand are added up by what they cost; reach the dealer's number and the pot is yours, miss it and you pay.

import type { EncSim, EnemyId } from "@yard/core";
import { faceOf, gainGold } from "@yard/core";
import { didDeed } from "../../deeds.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { withoutHim } from "./once-gone.ts";

/** Who deals (and the step he is needed for: once-gone.ts), his numbers turn by turn and round again, what a pot pays, and what it costs to miss. */
type Data = { readonly who: EnemyId; readonly numbers: readonly number[]; readonly pot: number; readonly stake: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** What the screen shows of it: his number, and what each card in your hand is worth as it stands. */
export type PotNow = { readonly pot: { readonly number: number; readonly wins: number; readonly costs: number; readonly cards: readonly (readonly [uid: number, worth: number])[] } };

const numberNow = (es: EncSim): number => dataOf(es).numbers[(es.enc.turn - 1) % dataOf(es).numbers.length]!;
const cards = (es: EncSim): (readonly [number, number])[] => es.enc.piles.hand.map((h) => [h.uid, faceOf(es.game, es.run, h.uid)?.cost ?? 0] as const);
const dealing = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === dataOf(es).who);

export const hisNumber: RoomRule<number | null> = {
  id: "his_number",
  hooks: {
    turnEnd: (es, s) => {
      if (!dealing(es)) return;
      const { pot, stake } = dataOf(es);
      if (cards(es).reduce((n, [, c]) => n + c, 0) >= numberNow(es)) {
        const won = (s ?? 0) + 1;
        gainGold(es, pot);
        keep(es, won);
        didDeed(es, won);
      } else gainGold(es, -Math.min(stake, es.run.gold));
    },
  },
  foes: { gone: (es, _s, _foe, was) => withoutHim(es, was) },
  observe: (es) => {
    if (!dealing(es)) return null;
    const { pot, stake } = dataOf(es);
    return { pot: { number: numberNow(es), wins: pot, costs: stake, cards: cards(es) } } satisfies PotNow;
  },
  narrate: (now) => {
    const p = (now as PotNow | null)?.pot;
    return p === undefined ? [] : [`His number this turn: ${p.number}. The cards in your hand cost ${p.cards.reduce((n, [, c]) => n + c, 0)} together.`];
  },
};
