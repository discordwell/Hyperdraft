// The boards (`deals/`): the rules of a run on a board Wheels lent her, every one of them here, asked for by the line where
// the thing happens. What a board sets in the pack and leaves out of every offer is in its own file. On her own board each
// of these changes nothing.

import type { CardUid, EncSim, Game } from "../../../../packages/core/src/index.ts";
import { playsDeal } from "../../../../packages/core/src/index.ts";
import type { BlessingId, BoardView, CardLine, Clause, Kind, LineRun, LineState, RunTally } from "../types.ts";
import { KINDS, barSize, emptyBar } from "../types.ts";
import { KIND_WORD } from "./say.ts";

// ---- Hold It: no landing before a ride, and every ride triples the line -------------------------------------------------------

/** What a ride makes of the points in the line. */
export const HOLD_TIMES = 3;
/** Why a line does not land yet. */
export const RIDE_FIRST = "Ride it once first.";
/** What a ride multiplies the line's points by. */
export const rideTimes = (game: Game): number => (playsDeal(game, "hold-it") ? HOLD_TIMES : 1);

/** Whether the line has still to be ridden on before it may land. Whistled, she cannot ride: it may land at once, or her turn had no end. */
export const mustRide = (es: EncSim, s: LineState): boolean => playsDeal(es.game, "hold-it") && s.ridden === 0 && !s.whistled;

/** She rides with cards in the line: all it has in it grows. */
export function rideGrows(game: Game, s: LineState): void {
  const n = rideTimes(game);
  if (n === 1) return;
  for (const c of s.cards) {
    c.points *= n;
    if (c.into !== undefined) c.into *= n;
  }
  s.trickPoints *= n;
  s.plainPoints *= n;
}

// ---- No.: the kind of trick done most in the last fight counts for nothing in this one, and every other trick double -------------

/** How many times over a trick counts that is not refused. */
export const NO_TIMES = 2;
/** What the points a card brings to the line are multiplied by: a trick's, whatever brings them to it. */
export const countsTimes = (game: Game, trick: boolean): number => (trick && playsDeal(game, "no") ? NO_TIMES : 1);
/** Whether a trick of this kind counts for nothing in this fight. */
export const saysNo = (s: LineState, kind: Kind | null): boolean => kind !== null && kind === s.refused;

/** Clauses with the points they bring so many times over. */
const timesFx = (fx: readonly Clause[], n: number): readonly Clause[] => (n === 1 ? fx : fx.map((c) => ({ ...c, do: c.do.flatMap((d) => (d.act !== "points" ? [d] : n === 0 ? [] : [{ ...d, n: d.n * n }])) })).filter((c) => c.do.length > 0));
const doubled = new WeakMap<readonly Clause[], readonly Clause[]>();
/** A card's clauses with the points they bring as they count on her board. */
export function countedFx(game: Game, fx: readonly Clause[], trick: boolean): readonly Clause[] {
  const n = countsTimes(game, trick);
  if (n === 1) return fx;
  const hit = doubled.get(fx) ?? timesFx(fx, n);
  doubled.set(fx, hit);
  return hit;
}

/** What a card's count and its clauses bring to the line so many times over, at each tier; its own points are as they were. */
export function countsOver(d: CardLine, low: number, high: number): CardLine {
  if (low === 1 && high === 1) return d;
  const { reader, fx } = d;
  return {
    ...d,
    ...(reader === undefined || reader.pays === "block" ? {} : { reader: { ...reader, per: [reader.per[0] * low, reader.per[1] * high] as const } }),
    ...(fx === undefined ? {} : { fx: [timesFx(fx[0], low), timesFx(fx[1], high)] as const }),
  };
}

/** A line card with its own points, its count's and its clauses' as they count on her board, at each tier. */
export function countedLine(game: Game, d: CardLine): CardLine {
  const [low, high] = [0, 1].map((tier) => countsTimes(game, barSize({ ...emptyBar(), ...d.symbols[tier as 0 | 1] }) > 0)) as [number, number];
  return low === 1 && high === 1 ? d : { ...countsOver(d, low, high), points: [d.points[0] * low, d.points[1] * high] };
}

// ---- Back for More (`encore`): everybody gets up once, and a landing counts double the one before -------------------------------------------------

/** What each landing of a fight counts against the one before it, and the share of its health a felled foe gets up with, in Act 1 and after it. */
export const ENCORE = { times: 2, up: { first: 1 / 4, later: 1 / 2 } } as const;
export const isEncore = (game: Game): boolean => playsDeal(game, "encore");
export const encoreUp = (act: number): number => (act <= 1 ? ENCORE.up.first : ENCORE.up.later);
/** What the next landing's total is multiplied by. */
export const encoreTimes = (game: Game, s: LineState): number => (isEncore(game) ? ENCORE.times ** s.landings : 1);

// ---- All the Skin You've Got: every trick costs her health, and nothing gives it back ------------------------------------------------

/** What a trick costs as it is played. One that happens again costs no more. */
export const SKIN_COSTS = 3;
/** Why a trick that would take the last of it is not played. */
export const NO_SKIN = "That's all the skin you've got.";
export const isSkin = (game: Game): boolean => playsDeal(game, "all-the-skin");
/** Whether she has no health left to pay for a trick with. */
export const skinned = (es: EncSim): boolean => isSkin(es.game) && es.run.hp <= SKIN_COSTS;
/** Whether the gods may show this gift: one that gives health back is no gift to a run where nothing does. */
export const godsMayShow = (game: Game, gift: BlessingId): boolean => !(gift === "regrowth" && isSkin(game));

// ---- The Same Ten: whatever goes on the line on turn 1 is worth more, for good, an Ollie as much as a trick with a sign ----------------------------------------------------------------

/** What a card on the line is worth more by, for the rest of the run, each time it is done on a fight's first turn. */
export const TEN_BETTER = 3;
export const isTen = (game: Game): boolean => playsDeal(game, "the-same-ten");
/** A card of hers has gone on the line, for what it was worth: the next time it is worth more. Turn 1 only, or she does them over and over with one weak foe left; and a card that is hers for this fight alone is not one of the ten. */
export function gotBetter(es: EncSim, s: LineState, uid: CardUid): void {
  if (!isTen(es.game) || es.enc.turn !== 1 || es.run.deck[uid]?.lifetime !== "run") return;
  s.notches = { ...s.notches, [uid]: (s.notches[uid] ?? 0) + TEN_BETTER };
}

// ---- One-Trick Pony: one trick a turn, and it happens three times ---------------------------------------------------------------------

/** How often the turn's one trick happens. */
export const PONY_TIMES = 3;
/** Why a second trick is not played. */
export const ONE_A_TURN = "One trick a turn.";
export const isPony = (game: Game): boolean => playsDeal(game, "one-trick-pony");

// ---- what a run counts of its tricks, on any board --------------------------------------------------------------------------------

/** A trick is done, whatever it counts for. */
export function trickDone(s: LineState, kind: Kind | null): void {
  s.mostTricks = Math.max(s.mostTricks, s.tricksThisTurn);
  if (kind === null) return;
  s.did[kind] += 1;
  if (s.didMost === null || s.did[kind] >= s.did[s.didMost]) s.didMost = kind;
}

/** The run's counts with this fight in them; undefined until there is one to keep. */
export function tallyAfter(es: EncSim, s: LineState | null, before: RunTally | undefined): RunTally | undefined {
  if (s === null || barSize(s.did) === 0) return before;
  const did = before === undefined ? emptyBar() : { ...before.did };
  for (const k of KINDS) did[k] += s.did[k];
  const atOnce = es.enc.outcome === "victory" && es.run.act > 1 && es.enc.turn === 1;
  return { did, turn: Math.max(before?.turn ?? 0, s.mostTricks), first: (before?.first ?? 0) + (atOnce ? 1 : 0) };
}

/** The kind the next fight refuses. */
export const refusedNext = (es: EncSim, s: LineState | null): Pick<LineRun, "refused"> => (playsDeal(es.game, "no") && s?.didMost != null ? { refused: s.didMost } : {});

// ---- for the screens and the text game ----------------------------------------------------------------------------------------------

export function boardView(es: EncSim, s: LineState): BoardView | null {
  if (playsDeal(es.game, "hold-it")) return { on: "hold-it", held: s.cards.length > 0 && mustRide(es, s), times: HOLD_TIMES };
  if (playsDeal(es.game, "no")) return { on: "no", refused: s.refused, next: s.didMost, did: { ...s.did }, times: NO_TIMES };
  if (isEncore(es.game)) return { on: "encore", times: encoreTimes(es.game, s) };
  if (isSkin(es.game)) return { on: "all-the-skin", takes: SKIN_COSTS, out: skinned(es) };
  if (isTen(es.game)) return { on: "the-same-ten", better: TEN_BETTER, now: es.enc.turn === 1 };
  if (isPony(es.game)) return { on: "one-trick-pony", done: s.tricksThisTurn > 0, times: PONY_TIMES };
  return null;
}

/** What the board does now, said. */
export function boardSays(v: BoardView | null): readonly string[] {
  if (v === null) return [];
  if (v.on === "hold-it") return v.held ? [RIDE_FIRST] : [];
  if (v.on === "all-the-skin") return [v.out ? NO_SKIN : `Every trick costs ${v.takes} health.`];
  if (v.on === "the-same-ten") return [`On turn 1 a trick is worth ${v.better} more each time you do it, for good, and so is an Ollie.`];
  if (v.on === "one-trick-pony") return [v.done ? "That was this turn's trick." : `The next trick happens ${v.times} times, and it is this turn's only one.`];
  if (v.on === "encore") return v.times > 1 ? [`Back for more: the next landing counts ×${v.times}.`] : [];
  return [...(v.refused === null ? [] : [`He says No. to ${KIND_WORD[v.refused].many}: they count for nothing in this fight.`]), ...(v.next === null ? [] : [`Most of your tricks here are ${KIND_WORD[v.next].many}: he says No. to those next.`])];
}
