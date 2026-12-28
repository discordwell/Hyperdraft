// How a card couples, whatever couples it: a lay as the turn ends (whistle.ts), a card laid over a loaded carriage
// (lays.ts), a Berth and a carriage that comes back as a turn starts (turn.ts), a hand that changes places with the train
// (family/hand.ts), new Cinders behind the back carriage (`cindersRide`).

import type { Act, Lay, TrainCtx } from "../types.ts";
import { at } from "../types.ts";
import { happens } from "./hear.ts";
import { held, holding } from "./holds.ts";
import type { Chain } from "./run.ts";
import { climb, fireCar, flatcarOf, leave, newChain } from "./run.ts";
import { emptyPlaces, isEmpty } from "./places.ts";
import { cardSideOf, isBoxcar, sideOf } from "./side.ts";
import { runRules } from "./whose.ts";
import { coupledFlatcars } from "./who.ts";

/** A card couples on its flatcar, without its first fire. It pays nothing here. */
export function couple(ctx: TrainCtx, lay: Lay): void {
  // The new card leaves the hand first, so a hand of ten has a place for the old one.
  ctx.port.couple(lay.card);
  stand(ctx, lay);
}

/** A card that has left the hand stands coupled on its flatcar, and what hears one come to stand does. */
export function stand(ctx: TrainCtx, lay: Lay, lined = false): void {
  takesPlace(ctx, lay, lined);
  hasStood(ctx, lay.card);
}

/** What hears a card come to stand on the train does, once it has: nothing of one that found no place. */
export function hasStood(ctx: TrainCtx, card: number): void {
  const flatcar = flatcarOf(ctx, card);
  if (flatcar !== null) happens(ctx, "stands", { card, flatcar }, newChain("hand"));
}

/**
 * A card that has left the hand takes its place on the train: a car already there goes to the hand, and the cab's cows climb
 * aboard the new one. A laid card is one of the laid until it stands, so nothing that hears the old one go couples in its
 * place. Where the old one has come to be one that can't be destroyed, the new card finds no place and goes to the discard
 * pile, as one promised back does with no carriage empty. `lined`: it has just done its Play line as well.
 */
export function takesPlace(ctx: TrainCtx, lay: Lay, lined = false): void {
  const { s, port, t } = ctx;
  const old = s.cars[at(lay.flatcar)];
  // Read before the old one goes: it may be the one that says so.
  const less = old === undefined ? 0 : Math.max(0, ...held(ctx, "swingLay").map(({ rule }) => (rule.less === "all" ? port.cost(old) : (rule.less ?? 0))));
  const stays = old !== undefined && leave(ctx, lay.flatcar, "hand") === null;
  s.laid = s.laid.filter((l) => l.card !== lay.card);
  if (stays) return port.toDiscard(lay.card);
  if (old !== undefined) costsLessNow(ctx, old, less);
  const late = holding(ctx, "burnLate", 0);
  s.cars[at(lay.flatcar)] = lay.card;
  s.order.push(lay.card);
  if (!lined && s.lined) s.lined = s.lined.filter((c) => c !== lay.card);
  if (t.carHit === "hold") s.holds[at(lay.flatcar)] = t.hold;
  // A card that makes alight carriages last longer does so for those already alight as it couples, this turn's to burn up too.
  const longer = holding(ctx, "burnLate", 0) - late;
  if (longer > 0) for (const uid of Object.keys(s.alight)) s.alight[uid]! += longer;
  port.emit("couple", 0, { card: lay.card, flatcar: lay.flatcar });
  const waiting = s.cab;
  s.cab = 0;
  climb(ctx, lay.flatcar, waiting);
}

/**
 * A card that has coupled fires `times` as it does, each a turn of its own, and then the train hears that it has. In a
 * chain it does so once: one that destroys itself and couples again by what it did stands there, and that is the end of it.
 * `side`: what it does then, where that is not its own.
 */
export function settleIn(ctx: TrainCtx, card: number, times: number, chain: Chain, side: readonly Act[] | null = null): void {
  const fires = chain.coupled.has(card) ? 0 : times;
  if (fires > 0) chain.coupled.add(card);
  for (let i = 0; i < fires; i++) {
    const f = flatcarOf(ctx, card);
    if (f === null || ctx.port.over()) return;
    fireCar(ctx, f, { activated: false, by: null, how: chain.how, side }, i === 0 ? chain : { ...chain, pairs: new Set() });
  }
  if (!ctx.port.over()) happens(ctx, "coupled", { card, flatcar: flatcarOf(ctx, card) }, chain);
}

/**
 * The cards on the carriages that count the first turn's as the fight is won (the Old Milkers'; types.ts `FightTally.firstOn`)
 * are noted, once: as the first turn ends (whistle.ts), or as the fight is won in it (index.ts `closes`), when one that is
 * laid there counts as well. One that stands there then was coupled there in that turn, for the train starts empty. A dead carriage is
 * none, as it keeps every rider's rule silent.
 */
export function noteFirst(ctx: TrainCtx): void {
  const { s, port } = ctx;
  if (port.turn() !== 1 || s.fight.firstOn !== undefined) return;
  const places = Object.entries(s.whose ?? {}).filter(([, w]) => runRules(w.rider).length > 0);
  if (places.length === 0) return;
  s.fight.firstOn = places.flatMap(([f]) => {
    const card = s.cars[f] ?? s.laid.find((l) => at(l.flatcar) === f)?.card;
    return card === undefined || isBoxcar(ctx, card) || cardSideOf(ctx, card) === null ? [] : [card];
  });
}

/**
 * The back carriage, by its card, and the empty places behind it, front to back: where new Cinders couple. A boxcar rides
 * behind the carriages and is none of them: with it for the back one, a train that has any would have no place behind it
 * all fight long. Null with no carriage coupled.
 */
export function behindBack(ctx: TrainCtx): { readonly back: number; readonly places: readonly number[] } | null {
  const { s } = ctx;
  const f = coupledFlatcars(ctx).findLast((x) => !isBoxcar(ctx, s.cars[at(x)]!));
  return f === undefined ? null : { back: s.cars[at(f)]!, places: emptyPlaces(s).filter((x) => x > f && !s.laid.some((l) => l.flatcar === x)) };
}

/** The act `couple` from `cinder`: n new Cinders couple there, and each does once what the back carriage did as they came; the pass under way comes to none of them again. */
export function cindersRide(ctx: TrainCtx, n: number, chain: Chain): void {
  const { s, port } = ctx;
  const there = behindBack(ctx);
  if (there === null) return;
  const side = sideOf(ctx, there.back);
  for (const flatcar of there.places.slice(0, n)) {
    if (port.over()) return;
    // What the one before it did can have loaded this place.
    if (!isEmpty(s, flatcar)) continue;
    const card = port.newCinder();
    couple(ctx, { card, flatcar });
    chain.pass.had.add(card);
    // Among Dead Ringers it does it as they say, upgraded too.
    settleIn(ctx, card, 1, chain, sideOf(ctx, card) ?? side);
  }
}

/** A card in the hand costs so much less to play this turn. */
export function costsLessNow({ s }: TrainCtx, card: number, n: number): void {
  if (n > 0) s.turn.less[String(card)] = (s.turn.less[String(card)] ?? 0) + n;
}
