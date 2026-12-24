// A card laid in the turn: the player's own act (core `Mechanic.acts`), done and paid for as it is made.
//
// - `lay:<card>@<flatcar>` onto an empty flatcar: the card leaves the hand and stands there, doing nothing until it
//   couples as the turn ends (whistle.ts). A card played meanwhile finds it there: the flatcar is loaded, the hand a card
//   shorter, the energy spent.
//   Said of a card laid already it moves it, for nothing more.
// - `lift:<card>` takes it back until then, to its place in the hand, with the energy it took or the use of what made it
//   free. Two things hold it there: a card played since has counted the cards laid (`laysCounted`), or a foe stands on it.
// - `lay:` onto a loaded flatcar, where a `swingLay` holds: it couples there at once, and the old card is back in the hand
//   to play or lay this turn. It activates as the turn ends, as any laid card does, and is not taken back.
//   Regression (a player's look, 2026-12-21): "the old card goes to your hand" happened as the turn ended, so the card was
//   discarded with the rest of the hand.
//   A loaded carriage takes one card a turn: one laid over another this turn gives its place to none. It goes by the card,
//   wherever it stands by then. Regression (2026-12-24): with a card that lays for nothing once it is back in the hand,
//   two cards were laid over each other for as long as anybody liked, each time heard by the whole train.
//
// The end of the turn takes lays as well (payload.ts), for a player that thinks a whole turn through at once. What a lay
// costs and where one may stand is one rule for both.

import type { Lay, Laid, Tally, TrainCtx } from "../types.ts";
import { at, countsOf } from "../types.ts";
import { stand } from "./couple.ts";
import { settleFoes } from "./foes.ts";
import { giveBack, holdsNow, stays, useUp, usesLeft } from "./holds.ts";
import { isEmpty } from "./places.ts";
import { dataOfCard, isBoxcar } from "./side.ts";
import { doneAsPlayed } from "./cards.ts";

/** A card's name in a line a player reads ("Coal Shovel"); a search, which shows none, names nothing. */
export type Namer = (uid: number) => string;

export const layPayload = (l: Lay): string => `lay:${l.card}@${l.flatcar}`;
export const liftPayload = (card: number): string => `lift:${card}`;

/** The lay an act names, or null for any other act. */
export function layOf(payload: string): Lay | null {
  const m = /^lay:([1-9][0-9]{0,8})@([1-9][0-9]{0,2})$/.exec(payload);
  return m === null ? null : { card: Number(m[1]), flatcar: Number(m[2]) };
}
/** The card an act takes back, or null for any other act. */
export function liftOf(payload: string): number | null {
  const m = /^lift:([1-9][0-9]{0,8})$/.exec(payload);
  return m === null ? null : Number(m[1]);
}

// ---- the price -----------------------------------------------------------------------------------------------------

/** A card has come back to the hand: until this turn is over it is one that did. */
export function isBack(ctx: TrainCtx, card: number): void {
  const { turn } = ctx.s;
  turn.returned = [...(turn.returned ?? []).filter((c) => c !== card), card];
}

/** A card is played: drawn again this turn, it is one that was drawn. */
export function isPlayed(ctx: TrainCtx, card: number): void {
  const { turn } = ctx.s;
  if (turn.returned?.includes(card) === true) turn.returned = turn.returned.filter((c) => c !== card);
}

/** Whether a card lays for nothing because it came back to the hand this turn (`freeBack`). */
const backForNothing = (ctx: TrainCtx, card: number): boolean => ctx.s.turn.returned?.includes(card) === true && holdsNow(ctx, "freeBack");

/**
 * What laying this card costs now: the cost printed on it and never under `layFloor` (a Cinder's, too), or nothing for one
 * that a `freeBack` lays, or while a `freeLays` has a use left. `nth`: how many lays that take a use of that are made
 * before it, `gone`: the carriages those took the place of. What makes a play cheaper is no part of it.
 */
export const layCost = (ctx: TrainCtx, card: number, nth = 0, gone?: ReadonlySet<number>): number => (backForNothing(ctx, card) || nth < usesLeft(ctx, "freeLays", gone) ? 0 : Math.max(ctx.port.cost(card), ctx.t.layFloor));

/** What making these lays costs, one after the other: one over a loaded carriage takes with it what that carriage laid for nothing. */
export function laysCost(ctx: TrainCtx, lays: readonly Lay[]): number {
  const gone = new Set<number>();
  let nth = 0;
  let n = 0;
  for (const { card, flatcar } of lays) {
    n += layCost(ctx, card, nth, gone);
    if (!backForNothing(ctx, card)) nth += 1;
    const on = ctx.s.cars[at(flatcar)];
    if (on !== undefined) gone.add(on);
  }
  return n;
}

/** A lay is made: it is one of the turn's, and paid for, with a use of what makes it free gone, but where it came back for nothing. */
export function payLay(ctx: TrainCtx, card: number): Pick<Laid, "paid" | "free"> {
  const paid = layCost(ctx, card);
  const free = backForNothing(ctx, card) ? [] : useUp(ctx, "freeLays");
  if (paid > 0) ctx.port.spendEnergy(paid);
  if (!ctx.s.turn.laid.includes(card)) ctx.s.turn.laid.push(card);
  return { paid, free };
}

// ---- where ---------------------------------------------------------------------------------------------------------

/** The card laid on a flatcar in the turn, still to couple. */
const laidOn = (ctx: TrainCtx, flatcar: number): number | undefined => ctx.s.laid.find((l) => l.flatcar === flatcar)?.card;

/** Whether a coupled card took another's place this turn, and so gives its own to none. */
const tookAPlace = (ctx: TrainCtx, card: number): boolean => ctx.s.turn.swung.includes(card);

/** The flatcars a card can be laid on now, from 1: the free ones no card is laid on, and with a `swingLay` the loaded ones that have taken no card this turn, whose car can be destroyed and is no boxcar, whose place goes with it. */
export function openFlatcars(ctx: TrainCtx): number[] {
  const swing = holdsNow(ctx, "swingLay");
  const gives = (f: number): boolean => {
    const on = ctx.s.cars[at(f)];
    return swing && on !== undefined && !isBoxcar(ctx, on) && !tookAPlace(ctx, on) && !stays(ctx, f);
  };
  const out: number[] = [];
  for (let f = 1; f <= ctx.s.flatcars; f++) if ((isEmpty(ctx.s, f) || gives(f)) && laidOn(ctx, f) === undefined) out.push(f);
  return out;
}

const flatcars = (n: number): string => (n === 1 ? "1 carriage" : `${n} carriages`);

/** Why a card cannot be laid there now, whatever it costs, or null. `moved`: it is laid on another carriage, and need not be in the hand. */
export function placeProblem(ctx: TrainCtx, l: Lay, name: Namer, moved = false): string | null {
  if (!moved && !ctx.port.hand().some((h) => h.uid === l.card)) return `${name(l.card)} is not in your hand`;
  if (l.flatcar > ctx.s.flatcars) return `the train has ${flatcars(ctx.s.flatcars)}, so there is no carriage ${l.flatcar} for ${name(l.card)}`;
  const on = ctx.s.cars[at(l.flatcar)];
  if (on !== undefined && isBoxcar(ctx, on)) return `a boxcar is on carriage ${l.flatcar}, and holds no card: couple ${name(l.card)} on an empty carriage`;
  if (on !== undefined && !holdsNow(ctx, "swingLay")) return `${name(on)} is coupled on carriage ${l.flatcar}: couple ${name(l.card)} on an empty carriage`;
  if (on !== undefined && tookAPlace(ctx, on)) return `${name(on)} was coupled over another card this turn, so no card takes its place: couple ${name(l.card)} on another carriage`;
  if (on !== undefined && stays(ctx, l.flatcar)) return `${name(on)} can't be destroyed, so no card takes its place: couple ${name(l.card)} on another carriage`;
  const under = laidOn(ctx, l.flatcar);
  return under === undefined ? null : `${name(under)} is on carriage ${l.flatcar}: couple ${name(l.card)} on an empty carriage`;
}

// ---- the acts ------------------------------------------------------------------------------------------------------

/** The lay of a card laid now, which another lay of it moves. */
const laidNow = (ctx: TrainCtx, card: number): Laid | undefined => ctx.s.laid.find((x) => x.card === card);

/** Why this lay cannot be made now, or null. */
export function layProblem(ctx: TrainCtx, l: Lay, name: Namer): string | null {
  const was = laidNow(ctx, l.card);
  if (was !== undefined) return staysProblem(ctx, was, name) ?? placeProblem(ctx, l, name, true);
  const place = placeProblem(ctx, l, name);
  if (place !== null) return place;
  const cost = layCost(ctx, l.card);
  const energy = ctx.port.energy();
  return cost <= energy ? null : `coupling ${name(l.card)} costs ${cost} energy: you have ${energy}`;
}

/** Lays a card, or moves one laid, which is paid for already and never passes through the hand: that may be full. */
export function lay(ctx: TrainCtx, l: Lay): void {
  const { s, port } = ctx;
  const over = s.cars[at(l.flatcar)] !== undefined;
  const was = laidNow(ctx, l.card);
  const from = was?.from ?? port.hand().findIndex((h) => h.uid === l.card);
  const price = was === undefined ? payLay(ctx, l.card) : { paid: was.paid, free: was.free };
  if (was === undefined) port.couple(l.card);
  else {
    s.laid = s.laid.filter((x) => x !== was);
    port.emit("lift", was.paid, { card: l.card, flatcar: was.flatcar });
  }
  s.laid.push({ ...l, ...price, from });
  if (over) {
    stand(ctx, l);
    s.turn.swung.push(l.card);
    return settleFoes(ctx);
  }
  port.emit("lay", price.paid, { card: l.card, flatcar: l.flatcar });
}

/** Why a laid card stays where it is, or null: a card played since has counted it, or a foe has climbed onto it, who would be left standing on nothing. */
function staysProblem(ctx: TrainCtx, l: Laid, name: Namer): string | null {
  if (l.read === true) return `a card you played counted ${name(l.card)}, so it stays on carriage ${l.flatcar}`;
  return ctx.s.boarders[at(l.flatcar)] === undefined ? null : `a foe stands on ${name(l.card)}, so it stays on carriage ${l.flatcar}`;
}

/** Why this card cannot be taken back now, or null. */
export function liftProblem(ctx: TrainCtx, card: number, name: Namer): string | null {
  const l = laidNow(ctx, card);
  if (l === undefined) return `you have not coupled ${name(card)} this turn`;
  return staysProblem(ctx, l, name) ?? (ctx.port.room() > 0 ? null : `your hand is full, so ${name(card)} has no place in it`);
}

/** Takes a laid card back. */
export function lift(ctx: TrainCtx, card: number): void {
  const { s, port } = ctx;
  const l = laidNow(ctx, card)!;
  s.laid = s.laid.filter((x) => x !== l);
  // One that was laid over a loaded carriage first, and came back, has been laid all the same.
  if (!s.turn.swung.includes(card)) s.turn.laid = s.turn.laid.filter((c) => c !== card);
  port.toHand(card, l.from);
  if (l.paid > 0) port.gainEnergy(l.paid);
  giveBack(ctx, l.free);
  port.emit("lift", l.paid, { card, flatcar: l.flatcar });
}

// ---- words ---------------------------------------------------------------------------------------------------------

export const layName = (l: Lay, name: Namer): string => `Couple ${name(l.card)} on carriage ${l.flatcar}`;
/** `flatcar`: where it is laid, or null for a card that is not. */
export const liftName = (card: number, flatcar: number | null, name: Namer): string => `Take ${name(card)} back${flatcar === null ? "" : ` from carriage ${flatcar}`}`;

const LAY_TYPED = /^(?:couple|lay)\s+(.+?)\s+on\s+(?:carriage|flatcar)\s+([1-9][0-9]{0,2})$/i;
const LIFT_TYPED = /^take\s+(.+?)\s+back(?:\s+from\s+(?:carriage|flatcar)\s+([1-9][0-9]{0,2}))?$/i;

/**
 * The act a player typed as its name says it: its payload, why it names none, or null for words that are no lay's. `hand`:
 * the card of the hand a name means. `laid`: the cards laid now, as the player sees them named.
 */
export function laysRead(typed: string, hand: (named: string) => number | null, laid: readonly { readonly uid: number; readonly name: string; readonly flatcar: number }[]): string | { readonly refused: string } | null {
  const lays = LAY_TYPED.exec(typed.trim());
  if (lays !== null) {
    const card = hand(lays[1]!);
    return card === null ? { refused: `${lays[1]!} is not a card in your hand` } : layPayload({ card, flatcar: Number(lays[2]) });
  }
  const lifts = LIFT_TYPED.exec(typed.trim());
  if (lifts === null) return null;
  const [, named, from] = lifts;
  const found = laid.find((l) => l.name.toLowerCase() === named!.toLowerCase() && (from === undefined || l.flatcar === Number(from)));
  return found === undefined ? { refused: `you have not coupled ${named!} on ${from === undefined ? "a carriage" : `carriage ${from}`} this turn` } : liftPayload(found.uid);
}

// ---- who counts them -----------------------------------------------------------------------------------------------

/** The counts of the cards laid, and those a card laid can change: a foe goes for one as if it had coupled (foe-words/cars.ts). */
const OF_LAYS: ReadonlySet<Tally> = new Set(["laid", "cars", "full"]);
const BY_LAYS: ReadonlySet<Tally> = new Set([...OF_LAYS, "named", "goesForTrain"]);
export const readsLays = (of: Tally): boolean => BY_LAYS.has(of);

/**
 * The cards laid so far were counted by something played, so each stays laid. Asked wherever a count of them is read
 * (acts.ts `tally`), and by an act that is worth more for a hand they have left (`drawTo`, a hand discarded).
 */
export function laysCounted(ctx: TrainCtx): void {
  for (const l of ctx.s.laid) l.read = true;
}

/** Whether a card's Play side counts the cards laid. */
function countsLays(ctx: TrainCtx, card: number): boolean {
  const c = dataOfCard(ctx, card);
  return c !== null && doneAsPlayed(c.data.played[c.tier]).some((a) => countsOf(a).some((of) => OF_LAYS.has(of)));
}

/**
 * The lays worth making before the turn ends: where another card of the hand counts them, the first copy of each kind on
 * the first free flatcar and on the last. Any other card is laid as well with the end of the turn, which lists it.
 */
export function layMenu(ctx: TrainCtx): string[] {
  const hand = ctx.port.hand();
  const readers = hand.filter((h) => countsLays(ctx, h.uid));
  if (readers.length === 0) return [];
  const free = openFlatcars(ctx).filter((f) => ctx.s.cars[at(f)] === undefined);
  const ends = [...new Set([free[0], free.at(-1)])].flatMap((f) => f ?? []);
  const kinds = new Set<string>();
  const energy = ctx.port.energy();
  const out: string[] = [];
  for (const h of hand) {
    const kind = `${h.key}:${ctx.port.card(h.uid).tier}`;
    if (kinds.has(kind) || !readers.some((r) => r.uid !== h.uid) || layCost(ctx, h.uid) > energy) continue;
    kinds.add(kind);
    out.push(...ends.map((flatcar) => layPayload({ card: h.uid, flatcar })));
  }
  return out;
}
