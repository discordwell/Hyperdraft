// Crates Off the Molly B. (fights.md 6): the crane never stops. A crate comes down as each of your turns ends, on whoever
// the hook is over, and then it swings along: down the row of them from the nearest, then you, then round again. Each
// step you fill swings it one further, and if whoever it is over goes down it is over the nearest of the rest.

import type { EncSim, EnemyUid, Json, TraitView } from "@yard/core";
import { computeHit, dealHit, emitMech, enemyDef, hitFactors, statusTableOf, trial } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a crate does to whoever it lands on. */
const hits = (es: EncSim): number => (roomOf(es).rule as unknown as { readonly hits: number }).hits;

/** Whoever the hook is over. */
type Under = EnemyUid | "you";
const row = (es: EncSim): readonly Under[] => [...es.enc.enemies.map((e) => e.uid), "you"];
/** Trial "crane": a crate comes down for each step you fill, and as a turn ends only if you filled none (`fell`: the turn a step last dropped one). */
type Hook = { readonly on: Under; readonly fell: number };
const hookOf = (s: Json): Hook | null => s as Hook | null;
const under = (es: EncSim, s: Json): Under => row(es).find((x) => x === hookOf(s)?.on) ?? row(es)[0]!;
/** What it comes to on whoever it is over: more on one who is Exposed, and less what a man's own Block takes. On you your Block is still to come, as with every blow. */
function lands(es: EncSim, on: Under): number {
  const he = es.enc.enemies.find((e) => e.uid === on);
  const hit = computeHit(hits(es), null, (he ?? es.enc.player).statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  return he === undefined ? hit : Math.max(0, hit - he.block);
}
/** What the screens show of whoever it is over: the rule's sign, and the mark he carries. The crate that comes down says it of him it falls on, for a step you fill with this pitch swings it on first. */
const shows = (es: EncSim, on: Under) => {
  const he = es.enc.enemies.find((e) => e.uid === on);
  return { sign: { n: lands(es, on), who: on }, short: he === undefined ? "The hook is over you" : `The hook is over ${he.cast ?? enemyDef(es.game.content, he.enemy).name}` };
};
const mark = (es: EncSim, on: Under, n = lands(es, on)): TraitView => ({ id: "under_the_hook", name: "Under the hook", n, says: `As your turn ends a crate comes down on him, and he loses ${n} health. Fill a step, and the hook goes on to the next, or to you after the last.` });
const swings = (es: EncSim, s: Json, fell = hookOf(s)?.fell ?? 0): void => { const all = row(es); keep(es, { on: all[(all.indexOf(under(es, s)) + 1) % all.length]!, fell }); };
function drops(es: EncSim, s: Json, fell?: number): void {
  const on = under(es, s);
  swings(es, s, fell);
  emitMech(es, "case", "crate", 1, () => "A crate comes off the hook.", { ...(on === "you" ? {} : { foe: on }), own: { now: shows(es, on), mark: mark(es, on) } });
  dealHit(es, { src: "case" }, null, on === "you" ? { unit: "player" } : { unit: "enemy", uid: on }, hits(es), true);
}

export const craneRule: RoomRule = {
  id: "crane",
  hooks: {
    turnEnd: (es, s) => { if (hookOf(s)?.fell !== es.enc.turn) drops(es, s); },
  },
  stepFilled: (es, s) => (trial("crane") ? drops(es, s, es.enc.turn) : swings(es, s)),
  foes: { traits: (es, s, foe) => (under(es, s) === foe ? [mark(es, foe)] : []) },
  observe: (es, s) => shows(es, under(es, s)),
};
