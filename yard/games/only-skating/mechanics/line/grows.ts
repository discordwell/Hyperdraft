// The foes whose hit grows by itself, and what each will hit for the next time it makes the move it shows: every Bailiff
// (his hit doubles each turn he stands), a foe with a move that is harder each time it comes round (the Provost's pistol,
// the Cook's cleaver, Lord Alabaster's "Off the floor, please"), and the Receiver, whose interest goes up every turn, in
// Velvet or out of her. The number is the rule's own: `debt/bailiff.ts` `hitAfter`, the move's next action in the foe's own
// order, and for the Receiver its next move whole, off the copy that prices the ride, since what it takes of her Block is in it. A hit that grows by what she does or by who stands (a ride past the Hungry Tick, a Trooper beside a
// Trooper) is not one of these: its foe's trait says it.

import type { ActionDef, EncSim, EnemyState, EnemyUid } from "../../../../packages/core/src/index.ts";
import { actionDef, computeHit, enemyByUid, enemyDef, foeDeals, hitFactors, intentHidden, opsIn, statusTableOf } from "../../../../packages/core/src/index.ts";
import { DUES, hitAfter, waitsFor } from "../debt/bailiff.ts";
import type { Blow, LineView } from "../types.ts";
import { FOE_STATUS } from "./foes.ts";
import { atHer } from "./park.ts";

/** The move he shows, by its name: the harder ones of a hit that grows are called the same. */
export const moveOf = (es: EncSim, e: EnemyState): string | null => (e.intent === null ? null : actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).name);

/** The first hit of a move with a number of its own, or null: a move that hits by a count (the Levy's) says its own words. */
function hitOf(a: ActionDef): number | null {
  const at = a.effect.find((o) => o.op === "attack");
  return at?.op === "attack" && typeof at.amount === "number" ? at.amount : null;
}

/** The move a foe makes when the one it shows comes round again: of those by that name in its own order the one after it, or the same again. From the move it shows and not from where it stands in that order, which a place can take it out of (the Cook, once he has only his cleaver). */
function nextOf(es: EncSim, e: EnemyState, shown: ActionDef): ActionDef {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const order = [...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : [])].map((id) => actionDef(pattern, id, es.run.difficulty));
  const steps = order.filter((a, i) => a.name === shown.name && order.findIndex((b) => b.id === a.id) === i);
  return steps[steps.findIndex((a) => a.id === shown.id) + 1] ?? shown;
}

/** What a hit of so many from him comes to, with what stands on him (a Bailiff's Dues). */
export function comesTo(es: EncSim, e: EnemyState, n: number): number {
  return computeHit(foeDeals(es, { src: "enemy", enemy: e.uid }, n), e.statuses, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
}

/** The hits of the move a foe shows, each as it would land: null for one with none, or one that goes by a count. */
export function blowOf(es: EncSim, e: EnemyState): Blow | null {
  if (e.intent === null) return null;
  const hits = opsIn(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect).flatMap((o) => (o.op === "attack" ? [o] : []));
  const [first] = hits;
  if (first === undefined || typeof first.amount !== "number" || hits.some((o) => typeof o.times !== "number")) return null;
  return { n: comesTo(es, e, first.amount), times: hits.reduce((n, o) => n + (o.times as number), 0) };
}

/** What is said of such a hit, `times` over now, of the move called `move`. */
export function growsSaid(g: LineView["grows"][number], times: number, move: string): string {
  const so = times > 1 ? `, ${times === 2 ? "twice" : `${times} times`}` : "";
  return g.times !== undefined ? `Ride on now, and its next turn hits you ${g.times === 1 ? "" : `${g.times} times `}for ${g.to}.` : g.soon ? `Harder every ${g.every ? "turn" : "time"}: ${so === "" ? `${g.to} next` : `next time ${g.to} damage${so}`}.` : `The next ${move} does ${g.to}${so}.`;
}
/** And of one who gets himself ready this turn (`LineView.readied`): what he does the turn after. */
export const readySaid = (r: LineView["readied"][number]): string => `The turn after: ${r.move}, ${r.n} damage${r.times === 1 ? "" : r.times === 2 ? ", twice" : `, ${r.times} times`}.`;

/** What each hit of the move a foe has lost for this turn would be, or of the one he shows: null for one that is no hit. */
export function wouldHit(es: EncSim, uid: EnemyUid): number | null {
  const e = enemyByUid(es, uid);
  if (e === null || e.intent === null) return null;
  const n = hitOf(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty));
  return n === null ? null : comesTo(es, e, n);
}

/** The foes whose shown hit will be harder the next time with nothing done about it: what each hit of it will be then, and whether it is every turn. `next`: what the Receiver hits for in her next turn if she rides on now; `again`: those who make the move they show in that turn again. */
export function growing(es: EncSim, next: Blow | undefined, again: readonly number[] = []): LineView["grows"] {
  const kit = { factors: hitFactors(es.game.content.tuning), table: statusTableOf(es.game) };
  return es.enc.enemies.flatMap((e) => {
    if (e.hp <= 0 || e.intent === null || e.intent.hesitate || intentHidden(es, e.uid)) return [];
    const shown = actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty);
    const base = hitOf(shown);
    if (base === null) return [];
    // What passes with the turn (a cue answered, a foe disarmed) is no part of the next one.
    const now: Record<string, number> = { ...(e.statuses as Readonly<Record<string, number>>), [FOE_STATUS.cue]: 0, [FOE_STATUS.yanked]: 0 };
    const deals = (n: number, wears: Readonly<Record<string, number>>): number =>
      computeHit(foeDeals(es, { src: "enemy", enemy: e.uid }, n), wears as EnemyState["statuses"], es.enc.player.statuses, true, kit.factors, kit.table);
    const dues = hitAfter(es, e);
    // One who waits shows the hit of his own turn, and that is the next one to come.
    if (dues !== null && waitsFor(es, e) > 0) return [];
    if (next !== undefined && atHer(es)?.uid === e.uid) {
      const shows = blowOf(es, e);
      return shows !== null && next.n * next.times > shows.n * shows.times ? [{ uid: e.uid as number, to: next.n, times: next.times, every: true, soon: true }] : [];
    }
    const later = dues === null ? now : { ...now, [DUES]: Math.max(0, dues.hit - base) };
    const to = deals(dues === null ? (hitOf(nextOf(es, e, shown)) ?? base) : base, later);
    return to > deals(base, now) ? [{ uid: e.uid as number, to, every: dues?.every ?? false, soon: dues?.every === true || again.includes(e.uid) }] : [];
  });
}
