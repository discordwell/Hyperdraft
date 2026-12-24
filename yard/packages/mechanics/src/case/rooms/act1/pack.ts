// Rats in the Coal Cellar (fights.md 6): a rat bites for as many rats as there are, so that every one you put down, and
// every one that comes up the chute, counts on all of them.

import type { EncSim, EnemyId, EnemyUid } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const whoOf = (es: EncSim): EnemyId => (roomOf(es).rule as unknown as { readonly who: EnemyId }).who;
const pack = (es: EncSim): number => es.enc.enemies.filter((e) => e.enemy === whoOf(es)).length;
const isOne = (es: EncSim, foe: EnemyUid): boolean => es.enc.enemies.some((e) => e.uid === foe && e.enemy === whoOf(es));

export const packRule: RoomRule = {
  id: "the_pack",
  observe: (es) => {
    const n = pack(es);
    return n === 0 ? { sign: { off: true } } : { short: n === 1 ? "1 rat here: it hits for 1" : `${n} rats here: each hits for ${n}`, sign: { n } };
  },
  foes: {
    attack: (es, _s, foe, as) => (isOne(es, foe) ? { amount: pack(es), times: as.times } : null),
    traits: (es, _s, foe) => (isOne(es, foe) ? [{ id: "in_a_pack", name: "In a pack", says: "It hits for the number of rats in the room." }] : []),
  },
};
