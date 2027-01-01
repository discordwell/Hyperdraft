// The Last Park's last boss (2.10, promises 30 and 31; the owner, LN614, LN620): Velvet's health stops at 1, since Her
// Highness holds her up. While she stands there an arm reaches out of her in place of her own moves; landed on again, she
// goes and Her Highness stands there at full health, one bar of it, and when that is empty the fight is over. There is one
// count, `LineState.reached`, from the arm's first reach on: each turn of it is one more move on Her Highness's own line (her
// habit `interest`, `n` on every move, shared among its hits), whether she is out yet or not. So Velvet never hangs there
// safely: a turn more for a bigger line, or for the 8x4, is a turn of that growing.
//
// She comes for whatever is owed there, so nobody else collects beside her, and she stands on so much Block for each debt Scuff has not paid by then (`owedBlock`).
//
// She takes the Block Scuff has left after each of her hits (her moves' `collect`), and what Scuff keeps as she comes out, and
// stands on it, and hits harder by half of it: a wall that stands turn after turn comes back, unless a landing breaks it off
// first. On every second turn she takes all of it before she hits, if the line rides (`strip`), which is said the turn
// before: Scuff lands by then, or pays for a bigger line in health and Grip. All she does to Scuff in one turn has a top that
// goes up with the turns she has been out (`turnsTop`), so no one turn of hers ends a run from good health before anybody has
// seen her grow; what is over the top is lost.

import type { ActionId, EncSim, EnemyId, EnemyState, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { actionDef, addBlock, addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyByUid, enemyDef, loseBlock, opsIn } from "../../../../packages/core/src/index.ts";
import { timesAt } from "../debt/daemons.ts";
import { debtTuning } from "../debt/tuning.ts";
import type { Debt, FoeHabit, FoeTakes, LineState } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { lineOf } from "../state.ts";
import { lostBlock } from "./effects.ts";
import { foeLineOf } from "./data.ts";
import { FOE_EV, FOE_STATUS, foeName, setStacks } from "./foes.ts";
import { lineTuning } from "./tuning.ts";

/** How much Block she stands on for each 1 her hit is harder: half of it comes back (words.ts `line.receiver`, content/park.ts). */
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
/** The last boss, who comes out of Velvet, or null. */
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

/**
 * The moves on her own line, oldest first, by their names: one for each time her hits have gone up (`interest`). The turn she
 * comes out in she makes none, so from then on they are all she has made, her arm's among them.
 */
export function herLine(es: EncSim, s: LineState): readonly string[] | null {
  const who = atHer(es), id = receiverOf(es.game), velvet = Object.values(es.game.content.enemies).find((d) => foeLineOf(es.game, d.id)?.role === "velvet");
  if (who === undefined || id === null || velvet === undefined || s.reached === 0) return null;
  const { pattern } = enemyDef(es.game.content, id), order = pattern.then.kind === "cycle" ? pattern.then.order : [], named = (a: ActionId): string => pattern.actions.find((x) => x.id === a)!.name;
  const all = s.reached - 1, own = s.receiver ? Math.min(all, Math.max(0, es.enc.turn - (s.outOn ?? es.enc.turn) - 1)) : 0, arm = velvet.pattern.actions.find((a) => collects(a.effect))?.name ?? "";
  return [...Array.from({ length: all - own }, () => arm), ...Array.from({ length: own }, (_, i) => named(order[i % order.length]!))];
}

/** The hits of the move it shows: how many, and what they come to together before anything makes them harder. */
function hitsShown(es: EncSim, who: EnemyState): { readonly n: number; readonly sum: number } {
  const ops = who.intent === null ? [] : opsIn(actionDef(enemyDef(es.game.content, who.enemy).pattern, who.intent.action, es.run.difficulty).effect);
  const plain = ops.flatMap((o) => (o.op === "attack" && typeof o.times === "number" ? [{ n: o.times, sum: typeof o.amount === "number" ? o.amount * o.times : 0 }] : []));
  return { n: Math.max(1, plain.reduce((n, o) => n + o.n, 0)), sum: plain.reduce((n, o) => n + o.sum, 0) };
}

/** Her Highness's own numbers on the run's setting: the most it does to her in a turn, and the Block it comes out in for a debt. */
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

/** Whether a move takes the Block Scuff has left. */
const collects = (effect: Parameters<typeof opsIn>[0]): boolean => opsIn(effect).some((o) => o.op === "mech" && o.id === LINE && o.ev === "collect");

/** Her turn has ended: with Velvet held up, every move she would make from now on is the arm's (the one of her moves that collects). */
export function armOut(es: EncSim): void {
  const v = heldUp(es);
  if (v === null) return;
  const actor = { actor: "enemy", enemy: v.enemy } as const;
  if (es.enc.swaps.some((x) => x.actor.actor === "enemy" && x.actor.enemy === v.enemy)) return;
  const { actions } = enemyDef(es.game.content, v.enemy).pattern;
  const arm = actions.find((a) => collects(a.effect));
  if (arm !== undefined) for (const a of actions) if (a !== arm) es.enc.swaps.push({ actor, from: a.id, to: arm.id });
}

/** Her turn starts: with Her Highness at her, in Velvet or out, its interest goes up; just come out, it takes the Block she kept. */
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
export const TAKES_ALL_NEXT = "Ride on next turn, and she takes all your Block before she hits.";
/** When it next takes all her Block before it hits, if she rides: 0 in the turn it shows that move, 1 in the one before, null further off. */
export function takesAllIn(es: EncSim): 0 | 1 | null {
  const who = atHer(es);
  if (who?.intent == null) return null;
  const { pattern } = enemyDef(es.game.content, who.enemy), order: readonly ActionId[] = pattern.then.kind === "cycle" ? pattern.then.order : [], i = order.indexOf(who.intent.action);
  const strips = (at: number): boolean => opsIn(actionDef(pattern, order[at % order.length]!, es.run.difficulty).effect).some((o) => o.op === "mech" && o.id === LINE && o.ev === "strip");
  return i < 0 ? null : strips(i) ? 0 : strips(i + 1) ? 1 : null;
}

/**
 * Her Highness's hits as they stand (`harder`). It is worked out again wherever the Block it wears may have changed (her
 * turn's start and end, a landing in the middle of it, Block she gains), so breaking the Block takes it off the hit it shows.
 */
export function weigh(es: EncSim, s: LineState): void {
  const who = atHer(es);
  if (who === undefined || s.reached === 0) return;
  setStacks(es, who, FOE_STATUS.interest, harder(es, s, who));
}

/** The one Her Highness acts through: Velvet held up, or itself once it is out. */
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

/** The Block it comes out in for these debts she has not paid, over what its arm wears already: more for each the more blessings she held as she took it (`Debt.held`). */
export const owedBlock = (es: EncSim, debts: readonly Debt[]): number => ((t, each) => debts.reduce((n, d) => n + Math.round(each * timesAt(t, d.held)), 0))(debtTuning(es.game), itsTakes(es)?.owed ?? 0);

/**
 * Her Highness stands up out of Velvet hit at her floor, at full health, in the same fight, and she is gone (promise 31): it
 * keeps the Block its arm took and what its hits have grown by. Whoever else stood there goes with her, and it wears what
 * her `debts` are worth to it. The owner, 2026-12-31: "The final fight [...] has way too many phases".
 */
export function bringReceiver(es: EncSim, s: LineState, velvet: EnemyUid, debts: readonly Debt[]): void {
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
  if (owed > 0) emitMech(es, LINE, FOE_EV.owed, owed, () => `${foeName(es, uid)} comes for what you owe, and stands on ${owed} Block for it.`, { foe: uid });
  weigh(es, s);
}
