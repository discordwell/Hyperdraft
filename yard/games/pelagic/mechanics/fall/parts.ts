// A hunt of several bodies that are one animal (rules 9: the Man o' War, the Fire Body). One of them is the hunter itself;
// each of the others is a kin that is a part of it (`FallFoe.part`). It blocks nothing, its wounds stay open, and a strike of
// hers may be sent at it (`Order.at`).
//
// The hunter's health is all they have together: what a part loses comes off it too, so the hunt is won with the last of
// them, and all that reads the hunter's health reads how much is still to do. What is left of it without the parts is the
// hunter's own body. Once that is gone, what comes for the hunter goes on to the part that has least health.

import type { EncSim, EnemyState } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { foeRead, isKin, theHunter } from "./floor.ts";

/** Whether this kin is a part of the hunter. */
export const isPart = (s: FallState, e: EnemyState): boolean => foeRead(s, e.uid).part === true;
/** The parts that stand beside the hunter's own body, as they came. */
export const partsOf = (es: EncSim, s: FallState): readonly EnemyState[] => es.enc.enemies.filter((e) => e.hp > 0 && isKin(es, e) && isPart(s, e));
/** The health of the hunter's own body: all of it in any other hunt, 0 for one whose own body is gone. */
export function bodyOf(es: EncSim, s: FallState): number {
  const uid = theHunter(es);
  const hp = uid === null ? 0 : (enemyByUid(es, uid)?.hp ?? 0);
  return Math.max(0, hp - partsOf(es, s).reduce((n, e) => n + e.hp, 0));
}
/** The part that has what comes for the hunter, whose own body is gone: the one with least health. Null while the hunter has it itself. */
export function standsIn(es: EncSim, s: FallState): EnemyState | null {
  const parts = partsOf(es, s);
  return parts.length === 0 || bodyOf(es, s) > 0 ? null : parts.reduce((a, b) => (b.hp < a.hp ? b : a));
}
