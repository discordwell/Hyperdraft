// The Back Room at Dunphy's (fights.md 9): what you don't use is your poker hand. As your turn ends, the cards still in
// your hand are added up by what they cost; reach the dealer's number and you clean him out. His number falls a little
// every turn, and what the case pays is the same whichever turn it is (docs/yard/four-dollars/staying.md).

import type { EncSim, EnemyId } from "@yard/core";
import { faceOf } from "@yard/core";
import { didDeed } from "../../deeds.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { withoutHim } from "./once-gone.ts";

/** Who deals (and the step he is needed for: once-gone.ts), and his numbers turn by turn: the last one stays. */
type Data = { readonly who: EnemyId; readonly numbers: readonly number[] };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** What the screen shows of it: his number, and what each card in your hand is worth as it stands. */
export type PotNow = { readonly pot: { readonly number: number; readonly cards: readonly (readonly [uid: number, worth: number])[] } };

const numberNow = (es: EncSim): number => {
  const { numbers } = dataOf(es);
  return numbers[Math.min(es.enc.turn, numbers.length) - 1]!;
};
const cards = (es: EncSim): (readonly [number, number])[] => es.enc.piles.hand.map((h) => [h.uid, faceOf(es.game, es.run, h.uid)?.cost ?? 0] as const);
const dealing = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === dataOf(es).who);

export const hisNumber: RoomRule = {
  id: "his_number",
  hooks: {
    turnEnd: (es) => {
      if (dealing(es) && cards(es).reduce((n, [, c]) => n + c, 0) >= numberNow(es)) didDeed(es, 1);
    },
  },
  foes: { gone: (es, _s, _foe, was) => withoutHim(es, was) },
  observe: (es) => (dealing(es) ? ({ pot: { number: numberNow(es), cards: cards(es) } } satisfies PotNow) : null),
  narrate: (now) => {
    const p = (now as PotNow | null)?.pot;
    return p === undefined ? [] : [`His number this turn: ${p.number}. The cards in your hand cost ${p.cards.reduce((n, [, c]) => n + c, 0)} together.`];
  },
};
