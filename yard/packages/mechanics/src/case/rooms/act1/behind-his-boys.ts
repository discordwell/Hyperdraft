// The School on Cable Street (fights.md 6): the Professor takes half of every hit while one of his boys is standing.

import type { EncSim, EnemyId, EnemyUid } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly who: EnemyId; readonly boys: EnemyId };

const covered = (es: EncSim, foe: EnemyUid): boolean => {
  const { who, boys } = roomOf(es).rule as unknown as Data;
  return es.enc.enemies.some((e) => e.uid === foe && e.enemy === who) && es.enc.enemies.some((e) => e.enemy === boys);
};

export const behindHisBoys: RoomRule = {
  id: "behind_his_boys",
  foes: {
    takes: (es, _s, foe, amount) => (covered(es, foe) ? Math.ceil(amount / 2) : amount),
    traits: (es, _s, foe) => (covered(es, foe) ? [{ id: "behind_his_boys", name: "Behind his boys", says: "He takes half of every hit while one of his boys is standing." }] : []),
  },
};
