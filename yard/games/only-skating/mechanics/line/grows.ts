// The foes whose hit grows by itself, and what each will hit for the next time it makes the move it shows: every Bailiff
// (his hit doubles each turn he stands), a foe with a move that is harder each time it comes round (the Provost's pistol,
// the Cook's cleaver, Lord Alabaster's "Off the floor, please"), and the Receiver, whose interest goes up every turn, in
// Velvet or out of her. The number is the rule's own: `debt/bailiff.ts` `hitAfter`, the move's next action in the foe's own
// order, and the habit's `n`. A hit that grows by what she does or by who stands (a ride past Bedtime, a Trooper beside a
// Trooper) is not one of these: its foe's trait says it.

import type { ActionDef, EncSim, EnemyState, EnemyUid } from "../../../../packages/core/src/index.ts";
import { actionDef, computeHit, enemyByUid, enemyDef, foeDeals, hitFactors, intentHidden, statusTableOf } from "../../../../packages/core/src/index.ts";
import { DUES, hitAfter, waitsFor } from "../debt/bailiff.ts";
import type { LineState, LineView } from "../types.ts";
import { FOE_STATUS } from "./foes.ts";
import { interestOn } from "./park.ts";

/** The first hit of a move with a number of its own, or null: a move that hits by a count (the Levy's) says its own words. */
function hitOf(a: ActionDef): number | null {
  const at = a.effect.find((o) => o.op === "attack");
  return at?.op === "attack" && typeof at.amount === "number" ? at.amount : null;
}

/** All a move hits for, each of its hits by its number, `oaths` more for one sworn to her debts: 0 for a move that hits nobody, null for one with a hit that goes by a count. */
export function hitsOf(a: ActionDef, oaths: number): number | null {
  return a.effect.reduce<number | null>((n, o) => (n === null || o.op !== "attack" ? n : typeof o.amount === "number" && typeof o.times === "number" ? n + (o.amount + (o.flags?.includes("oath") === true ? oaths : 0)) * o.times : null), 0);
}

/** The move a foe makes when the one it shows comes round again, by its name, in its own order from where it stands. */
function nextOf(es: EncSim, e: EnemyState, shown: ActionDef): ActionDef {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const cycle = pattern.then.kind === "cycle" ? pattern.then.order : [];
  const round = [...pattern.opener, ...cycle].slice(e.cursor.taken);
  const from = Math.max(0, e.cursor.taken - pattern.opener.length);
  const ahead = [...round, ...cycle.map((_, i) => cycle[(from + i) % cycle.length]!)].map((id) => actionDef(pattern, id, es.run.difficulty));
  return ahead.find((a) => a.name === shown.name) ?? shown;
}

/** What a hit of so many from him comes to, with what stands on him (a Bailiff's Dues). */
export function comesTo(es: EncSim, e: EnemyState, n: number): number {
  return computeHit(foeDeals(es, { src: "enemy", enemy: e.uid }, n), e.statuses, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
}

/** What each hit of the move a foe has lost for this turn would be, or of the one he shows: null for one that is no hit. */
export function wouldHit(es: EncSim, uid: EnemyUid): number | null {
  const e = enemyByUid(es, uid);
  if (e === null || e.intent === null) return null;
  const n = hitOf(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty));
  return n === null ? null : comesTo(es, e, n);
}

/** The foes whose shown hit will be harder the next time with nothing done about it: what each hit of it will be then, and whether it is every turn. */
export function growing(es: EncSim, s: LineState): LineView["grows"] {
  const kit = { factors: hitFactors(es.game.content.tuning), table: statusTableOf(es.game) };
  return es.enc.enemies.flatMap((e) => {
    if (e.hp <= 0 || e.intent === null || e.intent.hesitate || intentHidden(es, e.uid)) return [];
    const shown = actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty);
    const base = hitOf(shown);
    if (base === null) return [];
    // What passes with the turn (a cue answered, a foe yanked off balance) is no part of the next one.
    const now: Record<string, number> = { ...(e.statuses as Readonly<Record<string, number>>), [FOE_STATUS.cue]: 0, [FOE_STATUS.yanked]: 0 };
    const deals = (n: number, wears: Readonly<Record<string, number>>): number =>
      computeHit(foeDeals(es, { src: "enemy", enemy: e.uid }, n), wears as EnemyState["statuses"], es.enc.player.statuses, true, kit.factors, kit.table);
    const dues = hitAfter(es, e);
    // One who waits while others have their turns shows the hit of his own; the one after it is a round away.
    if (dues?.every === false && waitsFor(es, e) > 0) return [];
    const interest = interestOn(es, s, e.uid);
    const every = dues?.every ?? interest > 0;
    const later = dues !== null ? { ...now, [DUES]: Math.max(0, dues.hit - base) } : interest > 0 ? { ...now, [FOE_STATUS.interest]: (now[FOE_STATUS.interest] ?? 0) + interest } : now;
    const next = dues !== null || interest > 0 ? base : (hitOf(nextOf(es, e, shown)) ?? base);
    const to = deals(next, later);
    return to > deals(base, now) ? [{ uid: e.uid as number, to, every }] : [];
  });
}
