// People who get up again (docs/yard/four-dollars/fights.md, rules 5 and 6; EnemyDef.getsUp). Beaten, one leaves the row
// and lies where he fell (`enc.down`): nothing aims at him, he shows no intent and counts as nobody in the room. His turn
// come, he stands with part of his health, his statuses gone, at his old place in the row, and swings at the end of the
// turn after. Under a deal that says so everybody does (content `DealRules` everybodyGetsUp). Three things keep a man down for good: the fight has no more use for him (`staysDown`), his fall is what
// ends the case and he has got up from one, or he has fallen FALLS_MOST times, so a fight on fists alone still ends.

import type { EnemyId, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { DownState, EnemyState } from "../state.ts";
import { mulBps } from "../math.ts";
import { endsWith, openBeatIndex, progressSteps } from "../query.ts";
import { noStatuses, statusTableOf } from "../statuses.ts";
import { caseDef, enemyDef } from "./lookup.ts";
import type { Content, DefeatTarget, EnemyDef } from "../content.ts";
import { dealRule } from "../content.ts";
import { runPushed } from "./interpreter.ts";
import { hasStatic } from "./in-force.ts";
import { fireHook } from "./triggers.ts";

/** The most times one person goes down in a fight before he stays there. */
export const FALLS_MOST = 12;

/** How this one gets up, if he does: his own way, or everybody's where the run's deal says so in a case with steps to close it (content `DealRules`). */
export function getsUpOf(es: EncSim, enemy: EnemyId): EnemyDef["getsUp"] {
  const def = enemyDef(es.game.content, enemy);
  return def.getsUp ?? (everybodyRises(es) && def.untouchable !== true ? dealRule(es.game, "everybodyGetsUp") : undefined);
}

/** Whether the run's deal gets everybody up here, so beating them all closes nothing. A case with no steps closes as it always does. */
export const everybodyRises = (es: EncSim): boolean => dealRule(es.game, "everybodyGetsUp") !== undefined && caseDef(es.game.content, es.enc.caseId).beats.length > 0;

/** Whether anybody beaten here gets up at all: `getsUpOf`, unless something you carry keeps them all down. */
export const mayGetUp = (es: EncSim, enemy: EnemyId): boolean => getsUpOf(es, enemy) !== undefined && !hasStatic(es, "staysDown");

/** What has somebody up with your next turn on Hard, in words that end a sentence; null for whoever keeps his own time. */
export function soonerWhen(content: Content, up: NonNullable<EnemyDef["getsUp"]>): string | null {
  if (up.soon === undefined) return null;
  const { name } = enemyDef(content, up.soon.who);
  return up.soon.stands ? `while a ${name} stands` : `once no ${name} is left`;
}

/** What getting up is, for the sign on him and for the wiki. `health`: what he stands up with ("97 health"). */
export function getsUpSays(content: Content, up: NonNullable<EnemyDef["getsUp"]>, health: string, hard: boolean): string {
  const turns = up.after === 1 ? "turn" : `${up.after} turns`;
  const sooner = hard ? soonerWhen(content, up) : null;
  return sooner === null ? `Beaten, lies still for your next ${turns}, then stands with ${health}.` : `Beaten, stands up again with ${health}: as your next turn starts ${sooner}, else after ${turns}.`;
}

/** The health he stands up with. */
export function standingHealth(es: EncSim, e: Pick<EnemyState, "enemy" | "maxHp">): number {
  return Math.max(1, mulBps(e.maxHp, getsUpOf(es, e.enemy)?.healthBps ?? 0));
}

/**
 * Whether a person beaten now is beaten for good. One a Defeat step names is what the case asked for: in an ordinary case
 * his fall fills it; an elite or a boss is down for good only once nothing but beating people is left to do, or the
 * second time where his fall ends the case.
 */
export function staysDown(es: EncSim, e: Pick<EnemyState, "enemy" | "cast" | "falls">): boolean {
  if (!mayGetUp(es, e.enemy) || (e.falls ?? 0) >= FALLS_MOST) return true;
  // Under a deal that gets everybody up, his fall fills his step (`beatenHere`) and he gets up all the same.
  if (everybodyRises(es)) return false;
  const open = progressSteps(es.enc.progress).filter((s) => !s.filled);
  const named = open.some((s) => s.def.goals.some((g) => g.goal === "defeat" && (typeof g.enemy === "object" ? g.enemy.cast === e.cast : g.enemy === e.enemy)));
  if (!named) return false;
  if (es.enc.tier === "normal" || open.every((s) => s.def.goals.some((g) => g.goal === "defeat"))) return true;
  return (e.falls ?? 0) >= 1 && fallEnds(es, e.enemy);
}

/** Whether this one's fall is what ends the case, as it stands now (query.ts `endsWith`). */
export function fallEnds(es: EncSim, enemy: EnemyId): boolean {
  const { beats } = es.enc.progress;
  const key = endsWith(es.game.content, es.enc.caseId, beats, openBeatIndex(beats));
  const goal = beats[beats.length - 1]?.steps.find((s) => s.key === key)?.def.goals[0];
  return goal?.goal === "defeat" && goal.enemy === enemy;
}

/** Whether the one a Defeat goal names has been beaten: gone for good, or, where the deal gets everybody up, on the floor. */
export function beatenHere(es: EncSim, target: DefeatTarget): boolean {
  const is = (d: { readonly enemy: EnemyId; readonly cast: string | null }): boolean => (typeof target === "object" ? d.cast === target.cast : d.enemy === target);
  return es.enc.defeated.some(is) || (everybodyRises(es) && lying(es).some((d) => is(d.enemy)));
}

/** Lays down a person already off the row, until your next `after` turns are over, or, falling while they act, with your next turn if who is here then has him up. Returns the turn he stands on as things are, and his own where that is another. */
export function layDown(es: EncSim, e: EnemyState): { readonly up: number; readonly own?: number } {
  const next = es.enc.turn + 1;
  const up = es.enc.phase !== "player" && upSoon(es, e.enemy) ? next : next + (getsUpOf(es, e.enemy)?.after ?? 0);
  const { nextStopped: _, ...he } = e;
  const d: DownState = { enemy: { ...he, hp: 0, block: 0, statuses: noStatuses(statusTableOf(es.game)), intent: null, justIn: false, exposedFresh: false, falls: (e.falls ?? 0) + 1 }, up };
  (es.enc.down ??= []).push(d);
  const told = upOf(es, d);
  return told === up ? { up } : { up: told, own: up };
}

/** Whether who is here has him up with your next turn, whatever his own time is (content `EnemyDef.getsUp.soon`). */
export function upSoon(es: EncSim, enemy: EnemyId): boolean {
  const soon = getsUpOf(es, enemy)?.soon;
  return soon !== undefined && es.run.difficulty === "hard" && es.enc.enemies.some((e) => e.enemy === soon.who) === soon.stands;
}

/** The turn one of those lying stands on, as things are now. */
export const upOf = (es: EncSim, d: DownState): number => (es.enc.phase === "player" && upSoon(es, d.enemy.enemy) ? Math.min(d.up, es.enc.turn + 1) : d.up);

/** As your turn ends, who is here now settles when each of those lying stands: the turn you were told, whoever comes in or goes while they act. */
export function settleUp(es: EncSim): void {
  if (es.enc.down !== undefined) es.enc.down = es.enc.down.map((d) => ({ ...d, up: upOf(es, d) }));
}

/** Those lying now. */
export const lying = (es: EncSim): readonly DownState[] => es.enc.down ?? [];

/** How many of a kind are here, standing or lying: what "up to 2 Goons" counts. */
export function hereOf(es: EncSim, enemy: EnemyId): number {
  let n = 0;
  for (const e of es.enc.enemies) if (e.enemy === enemy) n++;
  for (const d of lying(es)) if (d.enemy.enemy === enemy) n++;
  return n;
}

/** Takes somebody lying out of the fight for good: he counts as beaten, or as gone. Does not settle. */
export function takeAway(es: EncSim, uid: EnemyUid, how: "killed" | "fled"): boolean {
  const at = lying(es).findIndex((d) => d.enemy.uid === uid);
  if (at === -1) return false;
  const [gone] = es.enc.down!.splice(at, 1);
  es.enc.defeated.push({ enemy: gone!.enemy.enemy, cast: gone!.enemy.cast });
  es.log.emit({ e: "defeated", enemy: uid, how });
  return true;
}

/** Those lying whom the fight has no more use for stay down for good (rule 6: his steps filled while he lay there). */
export function stayDown(es: EncSim): void {
  if (lying(es).length === 0) return;
  for (const d of [...lying(es)]) if (staysDown(es, { ...d.enemy, falls: 0 })) takeAway(es, d.enemy.uid, "killed");
}

/** Rule 140 for those lying: whoever would leave as a step fills leaves from the floor. */
export function lyingLeave(es: EncSim, on: "anyStepFilled"): void {
  for (const d of [...lying(es)]) {
    const goes = enemyDef(es.game.content, d.enemy.enemy).triggers.some((t) => t.on === on && t.effect.some((op) => op.op === "flee" && op.target.sel === "self"));
    if (goes) takeAway(es, d.enemy.uid, "fled");
  }
}

/** At the end of the enemy turn: whoever's turn is the next one stands, at his old place in the row (uids rise as people arrive). */
export function standUp(es: EncSim): void {
  for (const d of lying(es).filter((x) => x.up <= es.enc.turn + 1)) if (es.enc.outcome === null) stand(es, d, standingHealth(es, d.enemy));
}

/** One of those lying stands, with this much health. */
export function stand(es: EncSim, d: DownState, hp: number): void {
  es.enc.down!.splice(es.enc.down!.indexOf(d), 1);
  const e = d.enemy;
  e.hp = hp;
  const at = es.enc.enemies.findIndex((x) => x.uid > e.uid);
  es.enc.enemies.splice(at === -1 ? es.enc.enemies.length : at, 0, e);
  es.log.emit({ e: "stoodUp", enemy: e.uid, hp: e.hp });
  es.game.rules.goals.renew(es);
  // What a relic gives everyone who comes in, it gives him again.
  runPushed(es, () => fireHook(es, { on: "enemyArrived", enemy: e.uid }));
}
