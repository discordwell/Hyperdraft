// The end of the turn (a "whistle" in the code), and what couples a card. `whistle` does the payload's turn end in this
// order, each step but the last two stopping once the fight is over:
//
// 1. The foes are settled. From here until the next turn starts the turn is ending: what the train draws and gains is
//    kept for the next turn (run.ts `giveCards`, `giveEnergy`).
// 2. The laid cards couple, front to back, each paying its lay; then each fires once, front to back, in a pass of their
//    own that Drag does not hold, with those Swing Coupling laid in the turn. The foes are settled.
// 3. The lever. A highball: its energy, then the whole train runs again. Wide open: its energy, every car is set alight,
//    then that same pass. The foes are settled.
// 4. Runaway Boiler's burn: for each clause, 1 damage for every `boilerEvery` Heat left.
// 5. The fires: each alight car's count falls by 1, and those at 0 burn up, front to back. Each comes off the train to the
//    discard pile (its `on lost` acts run) and then every foe takes `burnUp`, the car's own.
// 6. The Cinders in the hand burn, each heard by the train, and `held` says how many: the ash bills them. The foes are
//    settled.
// 7. What the ash bills is told, on a turn that ends the fight too: `highball` for each highball of the turn (n the cars
//    that ran) and `throw` for the Cinders acts threw. Then what waits for the next turn: `later` and `laterEnergy`.
// 8. The train as the foes' turn begins is kept (`turn.lineup`), which their words read.
//
// What a turn's end will do is this function on a copy (`payload.ts` `forecastOn`), so what is shown is what happens.

import type { Lay, TrainCtx, Whistle } from "../types.ts";
import { at } from "../types.ts";
import { burnCinder } from "./acts.ts";
import { settleFoes } from "./foes.ts";
import { layCost, leverCost, swingOf } from "./payload.ts";
import { climb, coupledFlatcars, fireCar, flatcarOf, freshRun, leave, light, newChain, runTrain } from "./run.ts";

/** The end of the turn on a payload. */
export function whistle(ctx: TrainCtx, w: Whistle): void {
  const { s, port } = ctx;
  settleFoes(ctx);
  s.turn.ending = true;
  if (!port.over()) coupleLaid(ctx, w.lays);
  if (!port.over() && w.lever !== "end") {
    port.spendEnergy(leverCost(ctx, w.lever));
    if (w.lever === "wide") fireTrain(ctx);
    highball(ctx);
    settleFoes(ctx);
  }
  if (!port.over()) burnBoiler(ctx);
  if (!port.over()) burnCars(ctx);
  if (!port.over()) burnHand(ctx);
  for (const n of s.turn.highballs) port.emit("highball", n);
  if (s.turn.thrown > 0) port.emit("throw", s.turn.thrown);
  // Billed. One a carriage throws in the foes' turn is billed with the next turn's (index.ts `turnStart`).
  s.turn.thrown = 0;
  if (!port.over() && s.next.draw > 0) port.emit("later", s.next.draw);
  if (!port.over() && s.next.energy > 0) port.emit("laterEnergy", s.next.energy);
  s.turn.lineup = coupledFlatcars(ctx).map((f) => s.cars[at(f)]!);
}

/** Step 2. */
function coupleLaid(ctx: TrainCtx, laid: readonly Lay[]): void {
  const { s, port, t } = ctx;
  const lays = [...laid].sort((a, b) => a.flatcar - b.flatcar);
  if (lays.length + s.turn.laid.length === 0) return;
  lays.forEach((lay, nth) => {
    const cost = layCost(ctx, lay.card, nth);
    if (cost > 0) port.spendEnergy(cost);
    couple(ctx, lay);
  });
  if (t.firesAtCoupling) {
    s.run = freshRun();
    const chain = newChain(ctx, "hand");
    // Each card once, though one laid over, taken off and laid again was laid twice.
    const first = [...new Set([...s.turn.laid, ...lays.map((l) => l.card)])].sort((a, b) => (flatcarOf(ctx, a) ?? 0) - (flatcarOf(ctx, b) ?? 0));
    for (const card of first) {
      if (port.over()) break;
      const f = flatcarOf(ctx, card);
      if (f !== null) fireCar(ctx, f, { activated: false, by: null, how: "hand" }, chain);
    }
  }
  settleFoes(ctx);
}

/** Wide open: every car not alight yet is set alight, told first with how many. */
function fireTrain(ctx: TrainCtx): void {
  const cold = coupledFlatcars(ctx).filter((f) => ctx.s.alight[String(ctx.s.cars[at(f)])] === undefined);
  ctx.port.emit("wide", cold.length);
  for (const f of cold) light(ctx, f);
}

/** Step 4, told before the health it takes, which the chassis's own line says. */
function burnBoiler(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const every = port.fittings().has("brass_boiler") ? t.brassBoiler : t.boilerEvery;
  const n = s.turn.boilers * Math.floor(s.heat / every);
  if (n <= 0) return;
  port.emit("boiler", n);
  port.loseHp(n, null);
}

/** Step 5. A car another's loss took off, or lit, since the count has nothing to burn up now. */
function burnCars(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const up: number[] = [];
  for (const f of coupledFlatcars(ctx)) {
    const uid = s.cars[at(f)]!;
    const left = s.alight[String(uid)];
    if (left === undefined) continue;
    s.alight[String(uid)] = left - 1;
    if (left <= 1) up.push(uid);
  }
  s.turn.counted = true;
  for (const uid of up) {
    const f = flatcarOf(ctx, uid);
    if (f === null || port.over()) continue;
    leave(ctx, f, "discard", undefined, "burnUp");
    for (const foe of port.foes().map((x) => x.uid)) {
      if (port.over()) break;
      port.hit(foe, t.burnUp, uid, true);
      if (!s.turn.hitFoes.includes(foe)) s.turn.hitFoes.push(foe);
    }
    settleFoes(ctx);
  }
}

/** Step 6, but under the ash's arm `stay`, where a held Cinder goes to the discard pile with the hand. */
function burnHand(ctx: TrainCtx): void {
  const { port, ash } = ctx;
  if (ash.cinders === "stay") return;
  let burned = 0;
  for (const c of port.hand().filter((h) => h.cinder)) {
    if (port.over()) break;
    burnCinder(ctx, c.uid);
    burned += 1;
  }
  if (burned > 0) port.emit("held", burned);
  settleFoes(ctx);
}

/** One laid card couples on its flatcar, without its first fire: a car already there goes to the hand, and the cab's cows climb aboard the new one. It pays nothing here. */
export function couple(ctx: TrainCtx, lay: Lay): void {
  const { s, port, t } = ctx;
  // The new card leaves the hand first, so a hand of ten has a place for the old one.
  port.couple(lay.card);
  if (s.cars[at(lay.flatcar)] !== undefined) leave(ctx, lay.flatcar, "hand");
  s.cars[at(lay.flatcar)] = lay.card;
  if (t.carHit === "hold") s.holds[at(lay.flatcar)] = t.hold;
  port.emit("couple", 0, { card: lay.card, flatcar: lay.flatcar });
  const waiting = s.cab;
  s.cab = 0;
  climb(ctx, lay.flatcar, waiting);
}

/**
 * A card laid over a loaded carriage (Swing Coupling), inside the turn: it costs its lay, couples there at once, and the
 * old card is back in the hand to play or lay this turn. It activates as the turn ends, as any laid card does.
 * Regression (a player's look, 2026-12-21): "the old card goes to your hand" happened as the turn ended, so the card was
 * discarded with the rest of the hand.
 */
export function swing(ctx: TrainCtx, payload: string): void {
  const lay = swingOf(payload);
  if (lay === null) throw new Error(`the train takes no act "${payload}" inside a turn`);
  const cost = layCost(ctx, lay.card, 0);
  if (cost > 0) ctx.port.spendEnergy(cost);
  couple(ctx, lay);
  ctx.s.turn.laid.push(lay.card);
  settleFoes(ctx);
}

/** A highball: the whole train runs now, ignoring Drag and clearing it. Its cars are the ash's to bill (`turn.highballs`), but for a `clean` one, which throws nothing. Its energy is the caller's. Returns the cars that ran. */
export function highball(ctx: TrainCtx, clean = false): number {
  const n = runTrain(ctx, "highball");
  if (!clean) ctx.s.turn.highballs.push(n);
  return n;
}
