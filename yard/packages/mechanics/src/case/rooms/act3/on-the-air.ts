// The Midnight Reading (fights.md 62): the dearest card in your hand is read out over the air as your turn starts, and
// cannot be played that turn; it can still be pitched. With the man at the microphone down, two are.

import type { CardUid, EncSim, EnemyId } from "@yard/core";
import { dearestFirst, enemyByUid } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who is at the microphone, and how many cards are read with him there and without him. */
type Numbers = { readonly who: EnemyId; readonly reads: number; readonly alone: number };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** The cards read out this turn. */
const read = (s: unknown): readonly CardUid[] => (s as readonly CardUid[] | null) ?? [];
const atTheMicrophone = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === numbers(es).who);

export const onTheAirRule: RoomRule = {
  id: "on_the_air",
  hooks: {
    afterDraw: (es) => {
      const { reads, alone } = numbers(es);
      keep(es, dearestFirst(es).slice(0, atTheMicrophone(es) ? reads : alone));
    },
  },
  canPlay: (_es, s, card) => (read(s).includes(card) ? "It is being read out. You can still spend it." : null),
  foes: {
    traits: (es, _s, foe) => {
      const { who, reads, alone } = numbers(es);
      return enemyByUid(es, foe)?.enemy === who ? [{ id: "at_the_microphone", name: "At the microphone", n: reads, says: `He reads out ${reads === 1 ? "one card" : `${reads} cards`} a turn. With nobody at the microphone it is ${alone}.` }] : [];
    },
  },
  observe: (_es, s) => ({ marked: { cards: [...read(s)], says: "On the air" } }),
};
