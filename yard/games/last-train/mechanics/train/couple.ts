// How a card couples, whatever couples it: a lay as the turn ends (whistle.ts), a card laid over a loaded carriage
// (lays.ts), a Berth and a carriage that comes back as a turn starts (turn.ts).

import type { Lay, TrainCtx } from "../types.ts";
import { at } from "../types.ts";
import { happens } from "./hear.ts";
import type { Chain } from "./run.ts";
import { climb, fireCar, flatcarOf, leave } from "./run.ts";

/** A card couples on its flatcar, without its first fire. It pays nothing here. */
export function couple(ctx: TrainCtx, lay: Lay): void {
  // The new card leaves the hand first, so a hand of ten has a place for the old one.
  ctx.port.couple(lay.card);
  stand(ctx, lay);
}

/** A card that has left the hand stands coupled on its flatcar: a car already there goes to the hand, and the cab's cows climb aboard the new one. */
export function stand(ctx: TrainCtx, lay: Lay): void {
  const { s, port, t } = ctx;
  if (s.cars[at(lay.flatcar)] !== undefined) leave(ctx, lay.flatcar, "hand");
  s.cars[at(lay.flatcar)] = lay.card;
  s.order.push(lay.card);
  if (t.carHit === "hold") s.holds[at(lay.flatcar)] = t.hold;
  port.emit("couple", 0, { card: lay.card, flatcar: lay.flatcar });
  const waiting = s.cab;
  s.cab = 0;
  climb(ctx, lay.flatcar, waiting);
}

/** A card that has coupled fires `times` as it does, each a turn of its own, and then the train hears that it has. */
export function settleIn(ctx: TrainCtx, card: number, times: number, chain: Chain): void {
  for (let i = 0; i < times; i++) {
    const f = flatcarOf(ctx, card);
    if (f === null || ctx.port.over()) return;
    fireCar(ctx, f, { activated: false, by: null, how: chain.how }, i === 0 ? chain : { ...chain, pairs: new Set() });
  }
  if (!ctx.port.over()) happens(ctx, "coupled", { card, flatcar: flatcarOf(ctx, card) }, chain);
}
