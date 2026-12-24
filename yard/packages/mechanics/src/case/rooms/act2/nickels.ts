// The Numbers Man (fights.md 6): he is full of nickels, and some fall out of him for every so much you hit him for, until
// there are no more or he is out of the door.

import type { ActionId, EncSim, EnemyId } from "@yard/core";
import { enemyByUid, gainGold } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who he is; what falls out for each `every` damage, and how much there is of it; and his way out, on that turn. */
type Data = { readonly who: EnemyId; readonly pays: number; readonly every: number; readonly most: number; readonly out: ActionId; readonly on: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

type Paid = { readonly paid: number };

export const nickelsRule: RoomRule<Paid | null> = {
  id: "nickels",
  foes: {
    struck: (es, s, foe) => {
      const { who, pays, every, most } = dataOf(es);
      const man = enemyByUid(es, foe);
      if (man?.enemy !== who) return;
      const paid = s?.paid ?? 0;
      const due = Math.min(most, pays * Math.floor((man.maxHp - Math.max(0, man.hp)) / every));
      if (due <= paid) return;
      keep(es, { paid: due });
      gainGold(es, due - paid);
    },
    // What he will do is settled as the turn before it ends.
    move: (es, _s, foe, picked) => (enemyByUid(es, foe)?.enemy === dataOf(es).who && es.enc.turn + 1 >= dataOf(es).on ? dataOf(es).out : picked),
  },
  observe: (es, s) => ({ short: s === null ? `$${dataOf(es).pays} per ${dataOf(es).every} damage to him` : `$${s.paid} out of him so far`, sign: { n: s?.paid ?? 0 } }),
};
