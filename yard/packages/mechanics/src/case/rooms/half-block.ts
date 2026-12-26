// A man your Block only half stops, on Hard (docs/yard/four-dollars/hard-round-2.md, 2): each 2 of it stop 1 of his blow.
// Soldier Dace and the Bailiff, whose rooms have rules of their own (act2/one-blow.ts, act3/first-tag.ts) and take this
// beside them. Everybody else in the room meets your Block whole.

import type { EncSim, EnemyId, EnemyUid, FoeTrait, HitAnswer, IncomingHit } from "@yard/core";
import { enemyByUid } from "@yard/core";
import { roomOf } from "./rule.ts";

/** The case's data names him, and only Hard's does (content-noir dsl.ts `halfStopped`). */
const isHe = (es: EncSim, foe: EnemyUid): boolean => {
  const { halves } = roomOf(es).rule as { readonly halves?: EnemyId };
  return halves !== undefined && enemyByUid(es, foe)?.enemy === halves;
};

export const halfBlock = (es: EncSim, { amount, attack, source }: IncomingHit): HitAnswer => ({ pass: amount, block: true, ...(attack && source.src === "enemy" && isHe(es, source.enemy) ? { half: true } : {}) });

export const halfBlockTrait = (es: EncSim, foe: EnemyUid): readonly FoeTrait[] => (isHe(es, foe) ? [{ id: "half_block", name: "Through your guard", says: "Against him your Block counts half: 10 Block stops 5." }] : []);
