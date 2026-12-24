// Damage that is no strike, and what makes a strike harder. The strikes themselves, at the turn's end or now, are
// round.ts's, and whom the kin block is block.ts's.

import type { EncSim, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower } from "../../types.ts";
import { FALL_EV } from "../../types.ts";
import { isKin, kinOf, leftOf, powerOf, stands, theHunter, topOf } from "../floor.ts";
import { FALL_SOURCE, foeTakes } from "../foes.ts";
import { hurtFrom, tell } from "../queue.ts";
import { MOST, drop } from "./food.ts";
import { sink, sinkKin } from "./join.ts";

export { strikeNow } from "../round.ts";

/** Whom damage is dealt to: one foe, the hunter, each kin, or every foe. */
export type Hit = EnemyUid | "hunter" | "kins" | "foes";

/**
 * Damage to a foe that is no strike, all of it at once; what has nothing left sinks before anything else happens. Returns
 * the kin that sank. `rich`: food more if that sinks it.
 */
export function hit(es: EncSim, s: FallState, at: Hit, n: number, cause: Cause, rich = 0): number {
  if (n <= 0 || es.enc.outcome !== null) return 0;
  const kin = at === "kins" || at === "foes" ? kinOf(es).map((e) => e.uid) : at === "hunter" ? [] : [at];
  const hunter = at === "hunter" || at === "foes" ? theHunter(es) : null;
  for (const uid of hunter === null ? kin : [...kin, hunter]) {
    const e = enemyByUid(es, uid);
    if (e === null) continue;
    foeTakes(es, s, uid, n, FALL_SOURCE, { cause, told: (took, on) => tell(es, s, FALL_EV.hit, took, { who: { e: on }, cause }) });
    if (isKin(es, e)) hurtFrom(e, cause);
  }
  let sunk = 0;
  for (const uid of kin) {
    const e = enemyByUid(es, uid);
    if (e === null || e.hp > 0 || !isKin(es, e)) continue;
    sinkKin(es, s, e, cause);
    sunk += 1;
    drop(es, s, rich, cause);
  }
  return sunk;
}

/** Damage to one of hers that is no strike. One with nothing left sinks at once. */
export function hurt(es: EncSim, s: FallState, who: Follower, n: number, cause: Cause): void {
  if (n <= 0 || !stands(s, who)) return;
  const f = topOf(s, who);
  f.damage += n;
  tell(es, s, FALL_EV.hurt, n, { who: { f: f.id }, cause });
  if (leftOf(es, s, f) <= 0) sink(es, s, f, cause);
}

/** Power and toughness of this turn alone. */
export function pump(es: EncSim, s: FallState, who: Follower, power: number, toughness: number, cause: Cause): void {
  if (!stands(s, who)) return;
  const f = topOf(s, who);
  f.pump.power = Math.min(MOST, f.pump.power + power);
  f.pump.toughness = Math.min(MOST, f.pump.toughness + toughness);
  if (power === 0 && toughness > 0) tell(es, s, FALL_EV.given, toughness, { who: { f: f.id }, cause, gives: "toughness" });
  else tell(es, s, FALL_EV.pump, power, { who: { f: f.id }, cause });
}
/** Its power doubles this turn: the power it has at this moment is added (Shoal comes later, as it strikes). */
export const double = (es: EncSim, s: FallState, f: Follower, cause: Cause): void => pump(es, s, f, powerOf(es, s, f), 0, cause);
