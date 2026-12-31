// The Last Park's last boss (2.10, promises 30 and 31; the owner, LN614, LN620): Velvet's health stops at 1, since the
// Receiver holds her up. While she stands there its arm reaches out of her in place of her own moves; landed on again,
// she goes and it stands up at full health, one bar of it, and when that is empty the fight is over. It has one count,
// `LineState.reached`, from the arm's first reach on: each turn of it is the Receiver's interest (its habit, `n` on every
// move, shared among its hits), whether it is in her or out. So she never hangs there safely: a turn more for a bigger line, or for the 8x4, is a
// turn of its growing.
//
// It comes for whatever is owed there, so nobody else collects beside it: Velvet's Bailiffs and hers go as it comes out,
// none walks in after, and it wears so much Block for each debt she has not paid by then (`owedBlock`).
//
// It takes the Block she has left after each of its hits (its moves' `collect`), and what she keeps as it comes out, and
// wears it, and it hits harder by half the Block it wears: a wall that stands turn after turn comes back at her, unless she
// breaks it off it first. On every second turn it takes all her Block before it hits, if her line rides (`strip`), which is said
// the turn before: she lands by then, or she pays for a bigger line in health and Grip. All it does to her in one turn has a top that goes up with the turns it has been out (`turnsTop`), so no one turn
// of it ends a run from good health before she has seen it grow; what is over the top is lost.

import type { ActionId, EncSim, EnemyId, EnemyState, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { actionDef, addBlock, addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyByUid, enemyDef, loseBlock, opsIn } from "../../../../packages/core/src/index.ts";
import type { FoeHabit, FoeTakes, LineState } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { lineOf } from "../state.ts";
import { lostBlock } from "./effects.ts";
import { foeLineOf } from "./data.ts";
import { FOE_EV, FOE_STATUS, foeName, setStacks } from "./foes.ts";
import { lineTuning } from "./tuning.ts";

/** How much Block it wears for each 1 its hit is harder: half of it comes back at her (words.ts `line.receiver`, content/park.ts). */
const WORN_PER_HARDER = 2;

/** A foe's number on the run's setting: its habit's own on Hard, where it states one. */
export const habitN = (es: EncSim, h: FoeHabit): number => (es.run.difficulty === "hard" ? (h.hard ?? h.n) : h.n);

/** Velvet on the board, or null. */
export function velvetOf(es: EncSim): EnemyState | null {
  return es.enc.enemies.find((e) => e.hp > 0 && foeLineOf(es.game, e.enemy)?.role === "velvet") ?? null;
}

/** Velvet where she stands at her floor, held up, or null. */
export function heldUp(es: EncSim): EnemyState | null {
  const v = velvetOf(es);
  return v !== null && v.hp <= lineTuning(es.game).velvetFloor ? v : null;
}

const RECEIVER = new WeakMap<Game, EnemyId | null>();
/** The game's Receiver, who stands up out of her, or null. */
export function receiverOf(game: Game): EnemyId | null {
  let id = RECEIVER.get(game);
  if (id === undefined) RECEIVER.set(game, (id = Object.values(game.content.enemies).find((d) => foeLineOf(game, d.id)?.role === "receiver")?.id ?? null));
  return id;
}

/** What its move grows by every turn, all its hits together. */
export function growsBy(es: EncSim): number {
  const id = receiverOf(es.game);
  const h = id === null ? undefined : foeLineOf(es.game, id)?.habit;
  return h?.does === "interest" ? habitN(es, h) : 0;
}
/** What its move has grown by, `reached` turns in. */
const interest = (es: EncSim, s: LineState): number => growsBy(es) * Math.max(0, s.reached - 1);

/** The hits of the move it shows: how many, and what they come to together before anything makes them harder. */
function hitsShown(es: EncSim, who: EnemyState): { readonly n: number; readonly sum: number } {
  const ops = who.intent === null ? [] : opsIn(actionDef(enemyDef(es.game.content, who.enemy).pattern, who.intent.action, es.run.difficulty).effect);
  const plain = ops.flatMap((o) => (o.op === "attack" && typeof o.times === "number" ? [{ n: o.times, sum: typeof o.amount === "number" ? o.amount * o.times : 0 }] : []));
  return { n: Math.max(1, plain.reduce((n, o) => n + o.n, 0)), sum: plain.reduce((n, o) => n + o.sum, 0) };
}

/** The Receiver's own numbers on the run's setting: the most it does to her in a turn, and the Block it comes out in for a debt. */
export function itsTakes(es: EncSim): FoeTakes["hard"] | undefined {
  const id = receiverOf(es.game);
  return id === null ? undefined : foeLineOf(es.game, id)?.takes?.[es.run.difficulty === "hard" ? "hard" : "regular"];
}

/** The most every hit of its move comes to in this turn, before her Block. */
export function turnsTop(es: EncSim, s: LineState): number {
  const turn = itsTakes(es)?.turn;
  return turn === undefined ? Number.POSITIVE_INFINITY : turn.first + turn.more * Math.max(0, es.enc.turn - (s.outOn ?? es.enc.turn) - 1);
}

/** What each hit of its move is harder by: its share of what the move has grown by and of half the Block it wears, as far as the top of its turn leaves room. */
function harder(es: EncSim, s: LineState, who: EnemyState): number {
  const hits = hitsShown(es, who);
  const room = Math.floor((turnsTop(es, s) - hits.sum) / hits.n);
  return Math.max(0, Math.min(room, Math.floor((interest(es, s) + Math.floor(who.block / WORN_PER_HARDER)) / hits.n)));
}

/** Her turn has ended: with Velvet held up, every move she would make from now on is the arm's (the one of her moves that collects). */
export function armOut(es: EncSim): void {
  const v = heldUp(es);
  if (v === null) return;
  const actor = { actor: "enemy", enemy: v.enemy } as const;
  if (es.enc.swaps.some((x) => x.actor.actor === "enemy" && x.actor.enemy === v.enemy)) return;
  const { actions } = enemyDef(es.game.content, v.enemy).pattern;
  const arm = actions.find((a) => opsIn(a.effect).some((o) => o.op === "mech" && o.id === LINE && o.ev === "collect"));
  if (arm !== undefined) for (const a of actions) if (a !== arm) es.enc.swaps.push({ actor, from: a.id, to: arm.id });
}

/** Her turn starts: with the Receiver at her, in Velvet or out, its interest goes up; just come out, it takes the Block she kept. */
export function interestAtTurnStart(es: EncSim, s: LineState): void {
  const who = atHer(es);
  if (who === undefined) return;
  s.reached += 1;
  if (s.cameOut) collect(es, who.uid);
  s.cameOut = false;
  weigh(es, s);
  if (takesAllIn(es) === 1) emitMech(es, LINE, LINE_EV.takesAll, 1, () => TAKES_ALL_NEXT, { foe: who.uid });
}

/** Said over the stage the turn before. */
export const TAKES_ALL_NEXT = "Ride on next turn, and it takes all your Block before it hits.";
/** When it next takes all her Block before it hits, if she rides: 0 in the turn it shows that move, 1 in the one before, null further off. */
export function takesAllIn(es: EncSim): 0 | 1 | null {
  const who = atHer(es);
  if (who?.intent == null) return null;
  const { pattern } = enemyDef(es.game.content, who.enemy), order: readonly ActionId[] = pattern.then.kind === "cycle" ? pattern.then.order : [], i = order.indexOf(who.intent.action);
  const strips = (at: number): boolean => opsIn(actionDef(pattern, order[at % order.length]!, es.run.difficulty).effect).some((o) => o.op === "mech" && o.id === LINE && o.ev === "strip");
  return i < 0 ? null : strips(i) ? 0 : strips(i + 1) ? 1 : null;
}

/**
 * The Receiver's hits as they stand (`harder`). It is worked out again wherever the Block it wears may have changed (her
 * turn's start and end, a landing in the middle of it, Block she gains), so breaking the Block takes it off the hit it shows.
 */
export function weigh(es: EncSim, s: LineState): void {
  const who = atHer(es);
  if (who === undefined || s.reached === 0) return;
  setStacks(es, who, FOE_STATUS.interest, harder(es, s, who));
}

/** The one the Receiver acts through: Velvet held up, or itself once it is out. */
export const atHer = (es: EncSim): EnemyState | undefined => heldUp(es) ?? es.enc.enemies.find((e) => e.hp > 0 && foeLineOf(es.game, e.enemy)?.role === "receiver");

/** The Block she has left goes on the foe who collects. */
export function collect(es: EncSim, by: EnemyUid): void {
  const took = loseBlock(es, { unit: "player" }, es.enc.player.block);
  if (took <= 0) return;
  addBlock(es, { unit: "enemy", uid: by }, took);
  emitMech(es, LINE, FOE_EV.collected, took, () => `${foeName(es, by)} takes the ${took} Block you have left.`, { foe: by });
  const s = lineOf(es);
  if (s !== null) lostBlock(es, s, took);
}

/** The Block it comes out in for so many debts she has not paid, over what its arm wears already. */
export const owedBlock = (es: EncSim, debts: number): number => debts * (itsTakes(es)?.owed ?? 0);

/**
 * The Receiver stands up out of Velvet hit at her floor, at full health, in the same fight, and she is gone (promise 31): it
 * keeps the Block its arm took and what its hits have grown by. Whoever else stood there goes with her, and it wears what
 * her `debts` are worth to it. The owner, 2026-12-31: "The final fight [...] has way too many phases".
 */
export function bringReceiver(es: EncSim, s: LineState, velvet: EnemyUid, debts: number): void {
  const id = receiverOf(es.game);
  if (id === null || s.receiver) return;
  const wore = enemyByUid(es, velvet)?.block ?? 0, owed = owedBlock(es, debts), others = es.enc.enemies.filter((e) => e.hp > 0 && e.uid !== velvet).map((e) => e.uid);
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
  s.receiver = true;
  s.cameOut = true;
  s.outOn = es.enc.turn;
  emitMech(es, LINE, LINE_EV.receiver, uid as number, undefined, { foe: uid });
  defeatEnemies(es, [velvet, ...others], "fled");
  addBlock(es, { unit: "enemy", uid }, wore + owed);
  if (owed > 0) emitMech(es, LINE, FOE_EV.owed, owed, () => `${foeName(es, uid)} comes for what you owe, and wears ${owed} Block for it.`, { foe: uid });
  weigh(es, s);
}
