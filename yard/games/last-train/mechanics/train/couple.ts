// How a card couples, whatever couples it: a lay as the turn ends (whistle.ts), a card laid over a loaded carriage
// (lays.ts), a Berth and a carriage that comes back as a turn starts (turn.ts), a hand that changes places with the train
// (family/hand.ts).

import type { Laid, Lay, TrainCtx } from "../types.ts";
import { at } from "../types.ts";
import { happens } from "./hear.ts";
import { held, holding } from "./holds.ts";
import type { Chain } from "./run.ts";
import { climb, fireCar, flatcarOf, leave } from "./run.ts";

/** A card couples on its flatcar, without its first fire. It pays nothing here. */
export function couple(ctx: TrainCtx, lay: Lay): void {
  // The new card leaves the hand first, so a hand of ten has a place for the old one.
  ctx.port.couple(lay.card);
  stand(ctx, lay);
}

/**
 * A card that has left the hand stands coupled on its flatcar: a car already there goes to the hand, and the cab's cows climb
 * aboard the new one. A laid card is one of the laid until it stands, so nothing that hears the old one go couples in its
 * place. Where the old one has come to be one that can't be destroyed, the new card finds no place and goes to the discard
 * pile, as one promised back does with no carriage empty. `lines`: it has just done its Play line as well.
 */
export function stand(ctx: TrainCtx, lay: Lay & Pick<Laid, "lines">): void {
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
  if (lay.lines === undefined && s.lined) s.lined = s.lined.filter((c) => c !== lay.card);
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
 */
export function settleIn(ctx: TrainCtx, card: number, times: number, chain: Chain): void {
  const fires = chain.coupled.has(card) ? 0 : times;
  if (fires > 0) chain.coupled.add(card);
  for (let i = 0; i < fires; i++) {
    const f = flatcarOf(ctx, card);
    if (f === null || ctx.port.over()) return;
    fireCar(ctx, f, { activated: false, by: null, how: chain.how }, i === 0 ? chain : { ...chain, pairs: new Set() });
  }
  if (!ctx.port.over()) happens(ctx, "coupled", { card, flatcar: flatcarOf(ctx, card) }, chain);
}

/** A card in the hand costs so much less to play this turn. */
export function costsLessNow({ s }: TrainCtx, card: number, n: number): void {
  if (n > 0) s.turn.less[String(card)] = (s.turn.less[String(card)] ?? 0) + n;
}
