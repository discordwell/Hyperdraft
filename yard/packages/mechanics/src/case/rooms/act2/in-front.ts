// Nobody Move (fights.md 32): who takes your hits on him is his own business (core EnemyDef `behind`); the rule only says of
// its sign when the way to him is open, and when there is nobody left in front of him.

import { inFrontOf } from "@yard/core";
import type { EnemyId, EncSim, EnemyState } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const covered = (es: EncSim, e: EnemyState): boolean => {
  const takes = inFrontOf(es, { unit: "enemy", uid: e.uid });
  return takes.unit === "enemy" && takes.uid !== e.uid;
};

export const inFrontRule: RoomRule = {
  id: "in_front",
  observe: (es) => {
    const { who } = roomOf(es).rule as unknown as { readonly who: EnemyId };
    if (!es.enc.enemies.some((e) => e.enemy === who)) return { short: "Nobody stands in front of him", sign: { off: true } };
    return es.enc.enemies.some((e) => covered(es, e)) ? null : { short: "He's Shaken now", sign: { done: true } };
  },
};
