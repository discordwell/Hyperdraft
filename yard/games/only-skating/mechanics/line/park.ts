// The Last Park's last boss (2.10, promises 30 and 31; the owner, LN614, LN620): Velvet's health stops at 1, since the
// Receiver holds her up. While she stands there its arm reaches out of her in place of her own moves; landed on again,
// she goes and it stands up at full health. It has one count, `LineState.reached`, from the arm's first reach on: each
// turn of it is the Receiver's interest (its habit, `n` on every hit), whether it is in her or out. So she never hangs
// there safely: a turn more for a bigger line, or for the 8x4, is a turn of its growing.
//
// It takes the Block she has left after each of its hits (its moves' `collect`), and what she keeps as it comes out, and
// wears it, and it hits harder by half the Block it wears: a wall that stands turn after turn comes back at her, unless she
// breaks it off it first. All it does to her in one turn has a top that goes up with the turns it has been out (`turnsTop`), so no one turn
// of it ends a run from good health before she has seen it grow; what is over the top is lost.

import type { EncSim, EnemyId, EnemyState, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import type { CardUid, FallenFoe } from "../../../../packages/core/src/index.ts";
import { actionDef, addBlock, addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyByUid, enemyDef, loseBlock, opsIn, raiseFallen, toDiscard, toExhausted } from "../../../../packages/core/src/index.ts";
import type { FoeHabit, FoeParts, LineState } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { lineOf } from "../state.ts";
import { lostBlock } from "./effects.ts";
import { foeLineOf } from "./data.ts";
import { FOE_EV, FOE_STATUS, foeName, setStacks } from "./foes.ts";
import { numberWord } from "./say.ts";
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

/** What each of its hits grows by every turn. */
export function growsBy(es: EncSim): number {
  const id = receiverOf(es.game);
  const h = id === null ? undefined : foeLineOf(es.game, id)?.habit;
  return h?.does === "interest" ? habitN(es, h) : 0;
}
/** What its hits have grown by, `reached` turns in. */
const interest = (es: EncSim, s: LineState): number => growsBy(es) * Math.max(0, s.reached - 1);

/** The hits of the move it shows: how many, and what they come to together before anything makes them harder. */
function hitsShown(es: EncSim, who: EnemyState): { readonly n: number; readonly sum: number } {
  const ops = who.intent === null ? [] : opsIn(actionDef(enemyDef(es.game.content, who.enemy).pattern, who.intent.action, es.run.difficulty).effect);
  const plain = ops.flatMap((o) => (o.op === "attack" && typeof o.times === "number" ? [{ n: o.times, sum: typeof o.amount === "number" ? o.amount * o.times : 0 }] : []));
  return { n: Math.max(1, plain.reduce((n, o) => n + o.n, 0)), sum: plain.reduce((n, o) => n + o.sum, 0) };
}

/** The most all it does to her in this turn comes to, before her Block: its cards' blow and every hit of its move. */
export function turnsTop(es: EncSim, s: LineState): number {
  const id = receiverOf(es.game);
  const turn = id === null ? undefined : partsOf(es, id)?.turn;
  return turn === undefined ? Number.POSITIVE_INFINITY : Math.min(turn.most, turn.first + turn.more * Math.max(0, es.enc.turn - (s.outOn ?? es.enc.turn) - 1));
}

/** What each hit of its move is harder by: what they have grown by, and its share of half the Block it wears, as far as the top of its turn leaves room beside the cards it has hit her with. */
function harder(es: EncSim, s: LineState, who: EnemyState): number {
  const hits = hitsShown(es, who);
  const room = Math.floor((turnsTop(es, s) - (s.struck ?? 0) - hits.sum) / hits.n);
  return Math.max(0, Math.min(room, interest(es, s) + Math.floor(who.block / WORN_PER_HARDER / hits.n)));
}

/** What the move it shows hits her for in all, as hard as it is now. */
export function itsHit(es: EncSim, s: LineState): number {
  const who = atHer(es);
  if (who === undefined) return 0;
  const { n, sum } = hitsShown(es, who);
  return sum + n * harder(es, s, who);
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
  s.rising = false;
  delete s.struck;
  const who = atHer(es);
  if (who === undefined) return;
  s.reached += 1;
  if (s.cameOut) collect(es, who.uid);
  s.cameOut = false;
  weigh(es, s);
}

/**
 * The Receiver's hits as they stand (`harder`). It is worked out again wherever the Block it wears may have changed (her
 * turn's start and end, a landing in the middle of it, Block she gains) and once it has hit her with her cards, so breaking
 * the Block takes it off the hit it shows.
 */
export function weigh(es: EncSim, s: LineState): void {
  const who = atHer(es);
  if (who === undefined || s.reached === 0) return;
  setStacks(es, who, FOE_STATUS.interest, harder(es, s, who));
}

/** The cards it hits her with, by uid, in the order they come: those of the landing that put it down, then those in her hand. */
export type Thrown = { readonly landed: readonly number[]; readonly hand: readonly number[] };

/** It hits her with her cards for `n` in all: which, for whoever shows it; the health goes after (`spots.ts` `landCost`). */
export function throwsThem(es: EncSim, landed: ReadonlySet<number>, n: number): void {
  const who = standsHere(es);
  const its = who === null ? null : partsOf(es, who.enemy);
  if (who === null || its === null || n <= 0) return;
  // Where its turn has a top, no more of them strike than it has room for.
  const strike = Math.ceil(n / its.card);
  const own: Thrown = { landed: [...landed].slice(0, strike), hand: es.enc.piles.hand.slice(0, Math.max(0, strike - landed.size)).map((c) => c.uid) };
  emitMech(es, LINE, FOE_EV.thrown, n, () => `${foeName(es, who.uid)} hits you with ${strike === 1 ? "the card" : `the ${numberWord(strike)} cards`} for ${n}.`, { foe: who.uid, own });
}

/** It has hit her with her cards for `n`: its move does that much less, where the two together would be over its top. */
export function struck(es: EncSim, s: LineState, n: number): void {
  if (atHer(es) === undefined) return;
  s.struck = (s.struck ?? 0) + n;
  weigh(es, s);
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

/** The Receiver stands up out of Velvet hit at her floor, at full health, in the same fight, and she is gone (promise 31): it keeps the Block its arm took and what its hits have grown by. */
export function bringReceiver(es: EncSim, s: LineState, velvet: EnemyUid): void {
  const id = receiverOf(es.game);
  if (id === null || s.receiver) return;
  const wore = enemyByUid(es, velvet)?.block ?? 0;
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
  s.receiver = true;
  s.cameOut = true;
  s.outOn = es.enc.turn;
  s.rising = foeLineOf(es.game, id)?.parts !== undefined;
  emitMech(es, LINE, LINE_EV.receiver, uid as number, undefined, { foe: uid });
  addBlock(es, { unit: "enemy", uid }, wore);
  defeatEnemies(es, [velvet], "fled");
  weigh(es, s);
}

// ---- its parts ---------------------------------------------------------------------------------------------------------------
//
// 2026-12-23, the owner, who had won: "You, uh, made it way too easy. Took the 'hey it's fun to break the game' a little bit
// too far, without *something* that looks more like a real challenge." So no one landing is the end of it, whatever it deals.
// It stands up again and again, each time out of reach until her next turn, so each part of it has its own move and wants a
// landing of its own; and what puts it down it keeps. Every card of that landing is its for a turn, so the same line can't be
// said twice running and nothing left standing in it lands again by itself; and it hits her with every card she has out, those
// of the line and those still in her hand, so many health a card, which no Block stops. So what a turn draws is what it
// costs, and a line of one card that is far too big still has the hand behind it to pay for. How big the landing is costs
// nothing, and carries on to the others.

const settingOf = (es: EncSim): keyof FoeParts => (es.run.difficulty === "hard" ? "hard" : "regular");

/** The Receiver's parts on the run's setting, or null for anybody else. */
const partsOf = (es: EncSim, enemy: EnemyId): FoeParts["hard"] | null => foeLineOf(es.game, enemy)?.parts?.[settingOf(es)] ?? null;

/** The Receiver's numbers on the run's setting, in the fight it is in, out or still in Velvet; null in any other. */
export const itsParts = (es: EncSim): FoeParts["hard"] | null => ((id) => (id === null || (velvetOf(es) ?? standsHere(es)) === null ? null : partsOf(es, id)))(receiverOf(es.game));

/** The health of each time it has still to stand up again, first to last; none of anybody else's. */
export const partsLeft = (es: EncSim, s: LineState, e: EnemyState): readonly number[] => partsOf(es, e.enemy)?.parts.slice(1 + (s.downs ?? 0)) ?? [];

/** The health of all of its parts but the first, before it has stood up. */
export const partsAfter = (game: Game, id: EnemyId, on: keyof FoeParts): number => (foeLineOf(game, id)?.parts?.[on].parts.slice(1) ?? []).reduce((n, x) => n + x, 0);

/** The Receiver on the board, or null. */
const standsHere = (es: EncSim): EnemyState | null => es.enc.enemies.find((e) => e.hp > 0 && foeLineOf(es.game, e.enemy)?.role === "receiver") ?? null;

/** Whether it has only just stood up, out of her or from where a landing put it: no landing reaches it before her next turn. */
export const isRising = (es: EncSim, s: LineState, uid: number): boolean => s.rising === true && standsHere(es)?.uid === uid;

/** The Receiver has fallen with more of it to come: it is on its feet again at the next part's health, and makes the move it was about to. */
export function standsAgain(es: EncSim, s: LineState, fallen: FallenFoe): boolean {
  const [hp] = partsLeft(es, s, fallen.was);
  if (hp === undefined) return false;
  const { uid } = fallen.was;
  s.downs = (s.downs ?? 0) + 1;
  raiseFallen(es, fallen, { hp, acts: true });
  enemyByUid(es, uid)!.maxHp = hp;
  s.rising = true;
  emitMech(es, LINE, FOE_EV.gotUp, hp, () => `${foeName(es, uid)} gets back up with ${hp} health.`, { foe: uid });
  weigh(es, s);
  return true;
}

/** The cards of the line it would take with a landing that puts it down, out of her hand too (or the same line could be said again next turn): each of hers once, but one that is used up by being played, or that is landing the line this moment. */
function wouldTake(es: EncSim, cards: LineState["cards"]): readonly CardUid[] {
  const { exhausted, habits, resolving } = es.enc.piles;
  return [...new Set(cards.map((c) => c.uid as CardUid))].filter((uid) => es.run.deck[uid] !== undefined && uid !== resolving && !exhausted.includes(uid) && !habits.includes(uid));
}

/** Every card she has out as it stands up, each once: those of the line, which it takes wherever they lie (`held`: in her hand, for they have come round again), and the others in her hand. */
export function cardsOut(es: EncSim, cards: LineState["cards"]): { readonly takes: readonly CardUid[]; readonly held: readonly CardUid[]; readonly hand: readonly CardUid[] } {
  const takes = wouldTake(es, cards), hand = es.enc.piles.hand.map((c) => c.uid);
  return { takes, held: hand.filter((uid) => takes.includes(uid)), hand: hand.filter((uid) => !takes.includes(uid)) };
}

/** What a landing that puts it down costs her: the health it hits her for with so many cards, those it takes and those in her hand; no more than its turn's top leaves beside the move it still makes. */
export function hitsWith(es: EncSim, s: LineState, cards: number): number {
  const id = receiverOf(es.game);
  const its = id === null ? null : partsOf(es, id);
  const who = atHer(es);
  return its === null ? 0 : Math.min(cards * its.card, turnsTop(es, s) - (who === undefined ? 0 : hitsShown(es, who).sum));
}

const heldBy = (s: LineState, uid: number): LineState["seized"] => s.seized.filter((x) => x.by === uid && x.since !== undefined);

/** Cards it holds are hers again, in her discard pile. */
function givesBack(es: EncSim, s: LineState, held: LineState["seized"]): void {
  if (held.length === 0) return;
  s.seized = s.seized.filter((x) => !held.includes(x));
  for (const x of held) if (es.enc.piles.exhausted.includes(x.uid as CardUid)) toDiscard(es, x.uid as CardUid);
  emitMech(es, LINE, FOE_EV.freed, held.length, () => `${held.length === 1 ? "The card it took goes" : `The ${held.length} cards it took go`} back to your discard pile.`);
}

/** A landing has put it down, or brought it out of her: it drops what it held and has every card of this one. The cards it took, by uid. */
export function keepsLanding(es: EncSim, s: LineState, landed: LineState["cards"]): ReadonlySet<number> {
  const who = standsHere(es);
  if (who === null || partsOf(es, who.enemy) === null) return new Set();
  givesBack(es, s, heldBy(s, who.uid as number));
  const takes = wouldTake(es, landed);
  for (const uid of takes) {
    toExhausted(es, uid);
    s.seized.push({ by: who.uid as number, uid: uid as number, since: es.enc.turn });
  }
  if (takes.length > 0) emitMech(es, LINE, FOE_EV.kept, takes.length, () => `${foeName(es, who.uid)} keeps ${takes.length === 1 ? "the card" : `the ${takes.length} cards`} you landed.`, { foe: who.uid });
  return new Set(takes.map((uid) => uid as number));
}

/** Her turn is over: what it has had for the whole of it is hers again. */
export function dropsKept(es: EncSim, s: LineState): void {
  const who = standsHere(es);
  if (who !== null) givesBack(es, s, heldBy(s, who.uid as number).filter((x) => x.since! < es.enc.turn));
}

/** What stands on it while there is more of it to come: how often it gets up yet, and with what. */
export const partsSay = (times: number, next: number): string => `Put it down and it stands up again ${times === 1 ? "once more" : `${numberWord(times)} more times`}, next with ${next} health.`;
