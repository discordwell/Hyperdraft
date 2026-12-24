// The two marks (rules 7). Stung N: it takes N as its side's turn starts, and N falls by 1. Dazzled: a kin does nothing and
// blocks nothing this round; on the hunter each lies on one of its strikes, which is halved (block.ts `lightsOn`). The chassis's statuses
// of the same names on a foe are what the screen shows (foes.ts `showMarks`).

import type { EncSim, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower, Who } from "../../types.ts";
import { FALL_EV } from "../../types.ts";
import { foeMark, foeRead, keepsakeStatic, stands, stingWears, topOf } from "../floor.ts";
import { FALL_SOURCE, foeData, foeTakes, holdsStill, showMarks } from "../foes.ts";
import { happen, tell } from "../queue.ts";
import { MOST } from "./food.ts";

/** `by`: who put it there, where a foe did: "that foe gets it too". */
export function sting(es: EncSim, s: FallState, who: Follower | EnemyUid, n: number, cause: Cause, by?: Who): void {
  if (n <= 0 || es.enc.outcome !== null) return;
  if (typeof who === "object") {
    if (!stands(s, who)) return;
    const f = topOf(s, who);
    f.stung = Math.min(MOST, f.stung + n);
    const own = { who: { f: f.id }, cause, ...(by === undefined ? {} : { foe: by }) };
    tell(es, s, FALL_EV.sting, n, own);
    happen(es, s, { what: "stung", n, ...own });
    return;
  }
  const e = enemyByUid(es, who);
  if (e === null || e.hp <= 0) return;
  const lays = n + keepsakeStatic(es, s, "sting_more");
  const mark = foeMark(s, who);
  mark.stung = Math.min(MOST, mark.stung + lays);
  showMarks(es, s, who);
  tell(es, s, FALL_EV.sting, lays, { who: { e: who }, cause });
  happen(es, s, { what: "stung", who: { e: who }, n: lays, cause });
}

/** The Sting it has is doubled: no new Sting is put on it, so nothing that waits for one hears it. */
export function doubleSting(es: EncSim, s: FallState, uid: EnemyUid, cause: Cause): void {
  const n = foeRead(s, uid).stung;
  if (n <= 0 || enemyByUid(es, uid) === null) return;
  foeMark(s, uid).stung = Math.min(MOST, n * 2);
  showMarks(es, s, uid);
  tell(es, s, FALL_EV.sting, n, { who: { e: uid }, cause });
}

/** It takes at once all the damage its Sting still had to do: 5 is 5, 4, 3, 2 and 1. `stays`: the Sting stays on it, as all does that no longer wears off. */
export function cash(es: EncSim, s: FallState, uid: EnemyUid, cause: Cause, stays: boolean): void {
  const n = foeRead(s, uid).stung;
  if (n <= 0) return;
  if (!stays && stingWears(es, s) > 0) {
    foeMark(s, uid).stung = 0;
    showMarks(es, s, uid);
  }
  foeTakes(es, s, uid, (n * (n + 1)) / 2, FALL_SOURCE, { cause, stopped: false, told: (took, on) => tell(es, s, FALL_EV.stung, took, { who: { e: on }, cause }) });
}

export function dazzle(es: EncSim, s: FallState, uid: EnemyUid, cause: Cause): void {
  const e = enemyByUid(es, uid);
  if (e === null || e.hp <= 0 || es.enc.outcome !== null || foeData(es, e)?.blind === true) return;
  foeMark(s, uid).dazzled += 1;
  holdsStill(es, s, e);
  showMarks(es, s, uid);
  tell(es, s, FALL_EV.dazzle, 1, { who: { e: uid }, cause });
  happen(es, s, { what: "dazzled", who: { e: uid }, n: 1, cause });
}

/** Numb: this foe's strikes are weaker by its Sting, this round or for the fight. The round reads it as a strike is shown and as it lands. */
export const NUMB = "numb ";
export const numb = (s: FallState, uid: EnemyUid, fight: boolean): void => void (s.flags[`${fight ? "" : "turn."}${NUMB}${uid}`] = 1);
/** What a foe's strikes are weaker by now. */
export const weakBy = (s: FallState, uid: EnemyUid): number => (s.flags[`${NUMB}${uid}`] === 1 || s.flags[`turn.${NUMB}${uid}`] === 1 ? foeRead(s, uid).stung : 0);
/** What they will be weaker by as they land: the hunt's turn starts with its Sting, which then has worn off by this much. */
export const willWeakBy = (es: EncSim, s: FallState, uid: EnemyUid): number => Math.max(0, weakBy(s, uid) - (weakBy(s, uid) > 0 ? stingWears(es, s) : 0));
