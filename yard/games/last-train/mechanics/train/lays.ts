// A card laid in the turn: the player's own act (core `Mechanic.acts`), done and paid for as it is made.
//
// - `lay:<card>@<flatcar>` onto an empty flatcar: the card leaves the hand and stands there, doing nothing until it
//   couples as the turn ends (whistle.ts). A card played meanwhile finds it there: the flatcar is loaded, the hand a card
//   shorter, the energy spent.
//   Said of a card laid already it moves it, for nothing more.
// - `lift:<card>` takes it back until then, to its place in the hand, with the energy it took or the use of what made it
//   free. Two things hold it there: a card played since has counted the cards laid (`laysCounted`), or a foe stands on it.
// - Where a `bothLines` holds, the card does its Play line as well (acts.ts `doesPlayLine`), before it stands: as the turn
//   ends, or at once over a loaded carriage. The lay takes the use, and taking the card back returns it. One laid on a rider's
//   carriage that says so of itself does it by where it lies: moved off it, it does not.
// - `lay:` onto a loaded flatcar, where a `swingLay` holds: it couples there at once, and the old card is back in the hand
//   to play or lay this turn. It activates as the turn ends, as any laid card does, and is not taken back.
//   Regression (a player's look, 2026-12-21): "the old card goes to your hand" happened as the turn ended, so the card was
//   discarded with the rest of the hand.
//   A loaded carriage takes one card a turn: one laid over another this turn gives its place to none. It goes by the card,
//   wherever it stands by then. Regression (2026-12-24): with a card that lays for nothing once it is back in the hand,
//   two cards were laid over each other for as long as anybody liked, each time heard by the whole train.
//
// `move:<card>@<flatcar>`, where a `moves` holds for it: a coupled carriage goes to another place, for nothing and as often as she
// likes. An empty place takes it, and with one that is loaded, or has a card laid on it, it changes places.
//
// The end of the turn takes lays as well (payload.ts), for a player that thinks a whole turn through at once. What a lay
// costs and where one may stand is one rule for both.

import type { Lay, Laid, Rule, Tally, TrainCtx } from "../types.ts";
import { at, countsOf } from "../types.ts";
import type { ActAt } from "./acts.ts";
import { doesPlayLine } from "./acts.ts";
import { stand } from "./couple.ts";
import { isBottle } from "./foe-words/bottles.ts";
import { changePlaces, setOff } from "./family/pass.ts";
import { layPriceOf } from "./data.ts";
import { settleFoes } from "./foes.ts";
import type { Held } from "./holds.ts";
import { giveBack, held, holdsNow, stacked, stays, useUp, usesLeft } from "./holds.ts";
import { isEmpty } from "./places.ts";
import { newChain, sitsOut } from "./run.ts";
import { dataOfCard, isBoxcar, sideOf } from "./side.ts";
import { flatcarOf } from "./who.ts";
import { doneAsPlayed } from "./cards.ts";
import { placeRules, tellsTheirs } from "./whose.ts";

/** A card's name in a line a player reads ("Coal Shovel"); a search, which shows none, names nothing. */
export type Namer = (uid: number) => string;

export const layPayload = (l: Lay): string => `lay:${l.card}@${l.flatcar}`;
export const liftPayload = (card: number): string => `lift:${card}`;
export const movePayload = (m: Lay): string => `move:${m.card}@${m.flatcar}`;

const placed = (what: "lay" | "move", payload: string): Lay | null => {
  const m = /^(lay|move):([1-9][0-9]{0,8})@([1-9][0-9]{0,2})$/.exec(payload);
  return m === null || m[1] !== what ? null : { card: Number(m[2]), flatcar: Number(m[3]) };
};
/** The lay an act names, or null for any other act. */
export const layOf = (payload: string): Lay | null => placed("lay", payload);
/** The carriage an act moves, by its card, and where to; null for any other act. */
export const moveOf = (payload: string): Lay | null => placed("move", payload);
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

/**
 * A card is played: drawn again this turn, it is one that was drawn, and what made it free or cheaper is spent. With that
 * kept, Porter and Greener Grass given back by All Change! drew each other for no energy to the end of the turn (2026-12-24).
 */
export function isPlayed(ctx: TrainCtx, card: number): void {
  const { turn } = ctx.s;
  if (turn.returned?.includes(card) === true) turn.returned = turn.returned.filter((c) => c !== card);
  if (turn.free?.[String(card)] !== undefined) delete turn.free[String(card)];
  delete turn.less[String(card)];
}

/**
 * Whether a card lays for nothing because it came back to the hand this turn, by what brought it back (`return`'s `free`)
 * or by a `freeBack`. By that, one whose carriage has done its Play line does not: Iron Hide behind a coupled Cut Loose, with Milk It or Go Down Swinging, doubled her Block every turn
 * for no energy (2026-12-24).
 */
function backForNothing(ctx: TrainCtx, card: number): boolean {
  const { turn, lined } = ctx.s;
  if (turn.free?.[String(card)] !== undefined) return true;
  return turn.returned?.includes(card) === true && lined?.includes(card) !== true && holdsNow(ctx, "freeBack");
}

/**
 * What laying this card costs now: its own price for it, or the cost printed on it and never under `layFloor` (a Cinder's,
 * too), or nothing for one that came back for nothing, or while a `freeLays` has a use left. `nth`: how many lays that take a
 * use of that are made before it, `gone`: the carriages those took the place of. What makes a play cheaper is no part of it.
 */
export const layCost = (ctx: TrainCtx, card: number, nth = 0, gone?: ReadonlySet<number>): number => (backForNothing(ctx, card) || nth < usesLeft(ctx, "freeLays", gone) ? 0 : printedLay(ctx, card));

function printedLay(ctx: TrainCtx, card: number): number {
  const c = dataOfCard(ctx, card);
  return layPriceOf(c?.data ?? null, c?.tier ?? 0, ctx.port.cost(card), ctx.t);
}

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

/** A lay is made: it is one of the turn's, and paid for, with a use of what makes it free gone, but where it came back for nothing; and a use of what has it do its Play line too, where it has one. */
export function payLay(ctx: TrainCtx, card: number): Pick<Laid, "paid" | "free" | "lines"> {
  const paid = layCost(ctx, card);
  const free = backForNothing(ctx, card) ? [] : useUp(ctx, "freeLays");
  if (paid > 0) ctx.port.spendEnergy(paid);
  if (!ctx.s.turn.laid.includes(card)) ctx.s.turn.laid.push(card);
  const n = linesLaid(ctx, card);
  return n === 0 ? { paid, free } : { paid, free, lines: { n, by: useUp(ctx, "bothLines") } };
}

const linesOf = (rules: readonly Rule[]): number => stacked("bothLines", rules, 0);

/** How often a card laid now does its Play line too, wherever it is laid. */
export const linesAnywhere = (ctx: TrainCtx): number => linesOf(held(ctx, "bothLines").flatMap((h) => (h.rule.who === undefined ? [h.rule] : [])));
/** The same for this card, which may have none. */
export const linesLaid = (ctx: TrainCtx, card: number): number => (dataOfCard(ctx, card) === null ? 0 : linesAnywhere(ctx));

/** The rules of the rider's carriage a laid card lies on that have it do its Play line too. */
const linesHere = (ctx: TrainCtx, l: Laid): readonly Rule[] => (dataOfCard(ctx, l.card) === null ? [] : placeRules(ctx.s, l.flatcar).filter((r) => r.do === "while" && r.what === "bothLines" && r.who === "self"));

/** How often a laid card does its Play line before it stands: as its lay has it do so, and as the rider's carriage it lies on does. */
export const linesDone = (ctx: TrainCtx, l: Laid): number => (l.lines?.n ?? 0) + linesOf(linesHere(ctx, l));

/** A laid card does its Play line, as often as it is to, before it stands. */
export function doesBothLines(ctx: TrainCtx, l: Laid): void {
  const n = linesDone(ctx, l);
  if (n === 0 || ctx.port.over()) return;
  for (const r of linesHere(ctx, l)) tellsTheirs(ctx, r, l.card, l.flatcar);
  doesPlayLine(ctx, { card: l.card, flatcar: l.flatcar, tier: dataOfCard(ctx, l.card)?.tier ?? 0 }, n, newChain("hand"));
  settleFoes(ctx);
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
  if (isBottle(ctx, l.card)) return `${name(l.card)} is a bottle, and can't be coupled: play it, or leave it`;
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
  const laid: Laid = { ...(was ?? { from, ...payLay(ctx, l.card) }), ...l };
  if (was === undefined) port.couple(l.card);
  else {
    s.laid = s.laid.filter((x) => x !== was);
    port.emit("lift", was.paid, { card: l.card, flatcar: was.flatcar });
  }
  s.laid.push(laid);
  if (over) {
    doesBothLines(ctx, laid);
    if (port.over()) return;
    stand(ctx, laid, linesDone(ctx, laid) > 0);
    s.turn.swung.push(l.card);
    return settleFoes(ctx);
  }
  port.emit("lay", laid.paid, { card: l.card, flatcar: l.flatcar });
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
  giveBack(ctx, [...l.free, ...(l.lines?.by ?? [])]);
  port.emit("lift", l.paid, { card, flatcar: l.flatcar });
}

// ---- moving a carriage ---------------------------------------------------------------------------------------------

/** The rules that let her move this carriage now: those that are about any of them, and that of the place it stands on. */
const letMove = (ctx: TrainCtx, card: number): readonly Held<"moves">[] => held(ctx, "moves").filter((h) => h.rule.who === undefined || h.card === card);

/** Why nothing lets her move this carriage, though something may let her move another. */
function movesProblem(ctx: TrainCtx): string {
  const which = [...new Set(held(ctx, "moves").flatMap((h) => (h.flatcar === null ? [] : [h.flatcar])))];
  return which.length === 0 ? "nothing lets you move your carriages now" : `you can move only the card on carriage ${which.join(" or ")}`;
}

/** Why this carriage cannot be moved there now, or null. */
export function moveProblem(ctx: TrainCtx, m: Lay, name: Namer): string | null {
  const from = flatcarOf(ctx, m.card);
  if (from === null) return laidNow(ctx, m.card) === undefined ? `${name(m.card)} is on none of your carriages` : `${name(m.card)} has not coupled yet: couple it on another carriage instead`;
  if (isBoxcar(ctx, m.card)) return "a boxcar stays where it is";
  if (letMove(ctx, m.card).length === 0) return movesProblem(ctx);
  if (m.flatcar > ctx.s.flatcars) return `the train has ${flatcars(ctx.s.flatcars)}, so there is no carriage ${m.flatcar} to move ${name(m.card)} to`;
  if (m.flatcar === from) return `${name(m.card)} is on carriage ${from} already`;
  const on = ctx.s.cars[at(m.flatcar)];
  return on !== undefined && isBoxcar(ctx, on) ? `a boxcar is on carriage ${m.flatcar}, and stays where it is` : null;
}

/** The use a turn has of a place that has the card moved from it activate (`who: "self"`): kept by the place, for the card that comes there by the move is one of those on it. */
const movedFrom = (flatcar: number): string => `moves@${flatcar}`;

/** Of these rules the one that has this carriage activate once it is moved, one of the first so many of a turn; undefined where none does, or it has done so this turn. */
function activatesMoved(ctx: TrainCtx, card: number, lets: readonly Held<"moves">[] = letMove(ctx, card)): Held<"moves"> | undefined {
  const { movers = [], used } = ctx.s.turn;
  return lets.find(({ rule: { who, activate = 0 }, flatcar }) => (who === "self" ? activate > (used[movedFrom(flatcar!)] ?? 0) : activate > movers.length && !movers.includes(card)));
}

/** Whether this carriage activates if it is moved now: a rule says so, and it can. */
export function wouldActivate(ctx: TrainCtx, card: number): boolean {
  const from = flatcarOf(ctx, card);
  return from !== null && sideOf(ctx, card) !== null && !sitsOut(ctx, from, "hand") && activatesMoved(ctx, card) !== undefined;
}

/** Who lets her move them, as one who sets a carriage off: a coupled card, one played, or a fitting. */
function whoLets({ key, card, flatcar, lasting }: Held<"moves">): ActAt {
  if (lasting !== null) return { face: "played", card: lasting.by, target: null };
  return card === null ? { face: "bolted", key: key.slice(0, key.lastIndexOf("/")) } : { face: "coupled", card, flatcar: flatcar!, activated: false, by: null, root: card, heard: true };
}

/**
 * Moves a coupled carriage, whatever stands on it with it. What was coupled or laid at the place it goes to is where it came
 * from: laid cards couple as the turn ends, and one there would throw the carriage off. Then it activates, and not the
 * one it changed places with. One that can't (a foe aboard, a Cinder) leaves that to the next one moved.
 */
export function moveCarriage(ctx: TrainCtx, m: Lay): void {
  const { s, port } = ctx;
  const from = flatcarOf(ctx, m.card)!;
  // What the place it leaves says of it: the card says it no more once it has gone.
  const left = letMove(ctx, m.card).filter((h) => h.rule.who === "self");
  changePlaces(ctx, from, m.flatcar);
  s.laid = s.laid.map((l) => (l.flatcar === m.flatcar ? { ...l, flatcar: from } : l));
  port.emit("moved", from, m);
  const rule = activatesMoved(ctx, m.card, [...left, ...held(ctx, "moves").filter((h) => h.rule.who === undefined)]);
  s.turn.movers ??= [];
  if (rule === undefined) return;
  const own = rule.rule.who === "self";
  if (own && sideOf(ctx, m.card) !== null && !sitsOut(ctx, m.flatcar, "hand")) tellsTheirs(ctx, rule.rule, m.card, from);
  const before = s.turn.acted[String(m.card)] ?? 0;
  setOff(ctx, { at: whoLets(own ? { ...rule, flatcar: m.flatcar } : rule), chain: newChain("hand"), about: null, dealt: 0, took: 0 }, [m.card], 1);
  if ((s.turn.acted[String(m.card)] ?? 0) > before) {
    if (own) s.turn.used[movedFrom(from)] = (s.turn.used[movedFrom(from)] ?? 0) + 1;
    else s.turn.movers.push(m.card);
  }
  settleFoes(ctx);
}

/**
 * The moves worth making: they are free and without number, and a player that takes whatever is listed would move for ever
 * (aim.ts `aimMenu` is so too). So once one has been made this turn only those are left that have the carriage activate,
 * for each of them is one of so many. Off and onto each place a foe is going for, and every carriage to the two ends of the
 * train.
 */
export function moveMenu(ctx: TrainCtx): string[] {
  const { s, port } = ctx;
  if (!holdsNow(ctx, "moves")) return [];
  const named = new Set(port.foes().flatMap((f) => port.names(f.uid)));
  const out: string[] = [];
  for (const [k, card] of Object.entries(s.cars)) {
    if (s.turn.movers !== undefined && !wouldActivate(ctx, card)) continue;
    for (let flatcar = 1; flatcar <= s.flatcars; flatcar++) {
      const worth = named.has(Number(k)) || named.has(flatcar) || flatcar === 1 || flatcar === s.flatcars;
      if (worth && moveProblem(ctx, { card, flatcar }, () => "") === null) out.push(movePayload({ card, flatcar }));
    }
  }
  return out;
}

// ---- words ---------------------------------------------------------------------------------------------------------

/** A card on the train, coupled or laid, as the player sees it named. */
type OnTrain = { readonly uid: number; readonly name: string; readonly flatcar: number };

export const layName = (l: Lay, name: Namer): string => `Couple ${name(l.card)} on carriage ${l.flatcar}`;
/** `flatcar`: where it is laid, or null for a card that is not. */
export const liftName = (card: number, flatcar: number | null, name: Namer): string => `Take ${name(card)} back${flatcar === null ? "" : ` from carriage ${flatcar}`}`;

export const moveName = (m: Lay, name: Namer): string => `Move ${name(m.card)} to carriage ${m.flatcar}`;

const MOVE_TYPED = /^move\s+(.+?)(?:\s+from\s+(?:carriage|flatcar)\s+([1-9][0-9]{0,2}))?\s+to\s+(?:carriage|flatcar)\s+([1-9][0-9]{0,2})$/i;
/** The same for a move, `coupled` the cards on the carriages as the player sees them named. */
export function movesRead(typed: string, coupled: readonly OnTrain[]): string | { readonly refused: string } | null {
  const m = MOVE_TYPED.exec(typed.trim());
  if (m === null) return null;
  const [, named, from, to] = m;
  const found = coupled.find((c) => c.name.toLowerCase() === named!.toLowerCase() && (from === undefined || c.flatcar === Number(from)));
  return found === undefined ? { refused: `${named!} is not on ${from === undefined ? "one of your carriages" : `carriage ${from}`}` } : movePayload({ card: found.uid, flatcar: Number(to) });
}

const LAY_TYPED = /^(?:couple|lay)\s+(.+?)\s+on\s+(?:carriage|flatcar)\s+([1-9][0-9]{0,2})$/i;
const LIFT_TYPED = /^take\s+(.+?)\s+back(?:\s+from\s+(?:carriage|flatcar)\s+([1-9][0-9]{0,2}))?$/i;

/**
 * The act a player typed as its name says it: its payload, why it names none, or null for words that are no lay's. `hand`:
 * the card of the hand a name means. `laid`: the cards laid now, as the player sees them named.
 */
export function laysRead(typed: string, hand: (named: string) => number | null, laid: readonly OnTrain[]): string | { readonly refused: string } | null {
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
 * The lays over a loaded carriage whose card comes back cheaper to play (All Change!), which who thinks a turn through
 * weighs with its plays, for each gives another: the first copy of each kind of the hand on the first such carriage that is
 * alight, on the first and on the last.
 */
export function swapMenu(ctx: TrainCtx): string[] {
  if (!held(ctx, "swingLay").some((h) => h.rule.less !== undefined)) return [];
  const loaded = openFlatcars(ctx).filter((f) => ctx.s.cars[at(f)] !== undefined);
  const alight = loaded.find((f) => ctx.s.alight[String(ctx.s.cars[at(f)])] !== undefined);
  const over = [...new Set([alight, loaded[0], loaded.at(-1)])].flatMap((f) => f ?? []);
  const energy = ctx.port.energy();
  const kinds = new Set<string>();
  return ctx.port.hand().flatMap((h) => {
    const kind = `${h.key}:${ctx.port.card(h.uid).tier}`;
    if (kinds.has(kind) || layCost(ctx, h.uid) > energy) return [];
    kinds.add(kind);
    return over.map((flatcar) => layPayload({ card: h.uid, flatcar }));
  });
}

/**
 * The lays worth making before the turn ends: where another card of the hand counts them, the first copy of each kind on
 * the first free flatcar, on the last and on each rider's. Any other card is laid as well with the end of the turn, which lists it.
 */
export function layMenu(ctx: TrainCtx): string[] {
  const hand = ctx.port.hand().filter((h) => !isBottle(ctx, h.uid));
  const readers = hand.filter((h) => countsLays(ctx, h.uid));
  if (readers.length === 0) return [];
  const free = openFlatcars(ctx).filter((f) => ctx.s.cars[at(f)] === undefined);
  const ends = [...new Set([free[0], free.at(-1), ...free.filter((f) => ctx.s.whose?.[at(f)] !== undefined)])].flatMap((f) => f ?? []);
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
