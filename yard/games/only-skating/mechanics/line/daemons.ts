// What each of the gods' daemons does (docs/yard/only-skating/daemons.md, 4): it all goes by how she ends her turns and by what is in
// her line, so it is the line's. Who of them is there, and for which debt, is the debt's (`debt/daemons.ts`), which the line only
// reads; their numbers are `debt/tuning.ts`. One deed each, in his own fight on the road and beside any act's boss.
//
// What he hits for is worked out wherever his move is shown and as it lands, from the fight as it stands then (`foeAttack`), so the
// number over his head is what comes if she rides on, and what a landing makes of it stands on that LAND, off the copy that plays it.
//
// One who stands there for no debt and no card (the Collector's own, content/act3.ts) has his blow and no deed.

import type { EncSim, EnemyUid, FoeAttack, FoeTrait, SizedAttack } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import { DAEMONS, HALF, HALVES, daemonAt, daemonOf, healthAt, numberAt, numbersOf } from "../debt/daemons.ts";
import type { DaemonKey } from "../debt/daemons.ts";
import { debtTuning } from "../debt/tuning.ts";
import { daemonBy, daemonsStanding, debtOf } from "../state.ts";
import type { DaemonOn, LineState, PerAct } from "../types.ts";

/** One of them on the board, by uid: his key, and his place in the debt's list, or null there for one who stands for nothing. */
type His = { readonly key: DaemonKey; readonly on: DaemonOn | null };
function hisOf(es: EncSim, uid: number): His | null {
  const e = enemyByUid(es, uid as EnemyUid);
  return e === null || daemonOf(es.game.content.enemies[e.enemy]) === null ? null : { key: e.enemy as string as DaemonKey, on: daemonBy(es, uid) ?? null };
}

/** One of his blows in this act, on this setting. */
const blow = (es: EncSim, n: PerAct | undefined): number => numberAt(debtTuning(es.game), n, es.run.act, es.run.difficulty === "hard", "blow");

/** Whether she has landed this turn, however the turn ends. */
const landed = (s: LineState): boolean => s.landedOn.length > 0 || s.landedWith !== null;

// ---- the small ones ------------------------------------------------------------------------------------------------------

/** Whether the Heels are in the air: every second turn of the fight, once they do anything at all. */
const upNow = (es: EncSim, on: DaemonOn): boolean => es.enc.turn % 2 === 0 && on.from <= es.enc.turn;
/** Whether one of them is out of reach of any landing, and why, in a sentence. */
export const daemonOut = (es: EncSim, uid: number): boolean => ((h) => h?.key === "heel" && h.on !== null && upNow(es, h.on))(hisOf(es, uid));
export const IN_THE_AIR: FoeTrait = { id: "in_the_air", name: "In the air", says: "Nothing you land reaches her this turn, and as it ends she comes down on you." };

/** Whoever of a key stands first, by uid: of the Skinners the one who swings at a landing. */
const firstOf = (es: EncSim, key: DaemonKey): number | undefined => daemonsStanding(es).find((x) => hisOf(es, x.uid)?.key === key && enemyByUid(es, x.uid as EnemyUid)?.justIn !== true)?.uid;

// ---- his blow ------------------------------------------------------------------------------------------------------------

/** His attack as it would land now, or null for a foe who is none of the gods'. */
export function daemonBlow(es: EncSim, s: LineState, uid: EnemyUid, as: FoeAttack): SizedAttack | null {
  const his = hisOf(es, uid as number);
  if (his === null) return null;
  const { key, on } = his, n = numbersOf(debtTuning(es.game), key), hits = (amount: number, times = 1): SizedAttack => ({ ...as, amount, times });
  if (key === HALF) return hits(blow(es, n.halfHit));
  const whole = blow(es, n.hit);
  if (on === null) return hits(whole);
  switch (key) {
    case "skinner":
      return hits(whole, landed(s) && firstOf(es, key) !== (uid as number) ? 0 : 1);
    case "weeper":
      return hits(whole, on.bodies);
    case "heel":
      return hits(whole, upNow(es, on) ? 1 : 0);
    default:
      return hits(whole);
  }
}

/** What stands on one of them now beside what he says of himself. */
export function daemonTraits(es: EncSim, uid: number): readonly FoeTrait[] {
  return daemonOut(es, uid) ? [IN_THE_AIR] : [];
}

// ---- who is still to come of them --------------------------------------------------------------------------------------------

/** Whether one of these, felled, leaves somebody: two halves climb out of a Two-for-One. */
export const comesApartNow = (es: EncSim, fells: readonly number[]): boolean => fells.some((uid) => ((h) => h?.key === DAEMONS.hands.small && h.on !== null)(hisOf(es, uid)));
/** Whether a landing that fells these, and sends these home, still leaves one of the gods' to come, without the room's own lots: halves, or the next debt's daemon beside a boss. */
export const moreOfHis = (es: EncSim, fells: readonly number[]): boolean => (debtOf(es)?.waiting.length ?? 0) > 0 || comesApartNow(es, fells);

/** The health of those of them who are still to come: owed from the first turn, so having one come costs the test player nothing. */
export function daemonsToCome(es: EncSim): number {
  const debt = debtOf(es);
  if (debt === null) return 0;
  const t = debtTuning(es.game), hard = es.run.difficulty === "hard", act = Number(es.run.act);
  const gate = debt.waiting.reduce((n, id) => n + ((d) => (d === undefined ? 0 : healthAt(t, daemonAt(d.god, act, "gate"), act, "gate", hard)))(debt.owed.find((x) => x.id === id)), 0);
  return gate + HALVES * healthAt(t, HALF, act, "road", hard) * daemonsStanding(es).filter((x) => hisOf(es, x.uid)?.key === DAEMONS.hands.small).length;
}
