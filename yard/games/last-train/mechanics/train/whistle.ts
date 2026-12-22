// The whistle (unit `fire`): the end of the turn on its payload (synthesis 3.4), in order:
//
// 1. The foes' state is settled first (`foes.ts` `settleFoes`): a felled Company Town's models are sent off and the
//    fight ends here (LN284; promise 20).
// 2. The laid cards couple on, in flatcar order: each pays its lay's cost (`payload.ts` `layCost`, `nth` its place in
//    that order) and goes onto its flatcar (`couple`); a card laid on a coupled car (Swing Coupling) sends the old one
//    to the hand (`leave` to the hand). Then, under `firesAtCoupling`, each laid card fires once, in flatcar order,
//    wherever it stands by then, in one run of their own (a fresh run tally; fork F1). A coupling's fire is the card's
//    first, not the train's run: Drag does not stop it, nor what it fires (Drag holds the turn's run and is cleared by
//    a highball's), and a free flatcar has no boarder. The foes are settled again.
// 3. The highball, if the payload names it: its energy (`highball`, or `biggerWhistle` with Bigger Whistle), then the
//    whole train runs again (`run.ts` `runTrain` "highball"), ignoring Drag, and Drag is 0. The foes are settled again,
//    so a Town the run fells takes its models with it before the foes act.
// 4. Runaway Boiler's clause: `turn.boilers` times, 1 damage for every `boilerEvery` Heat left (`brassBoiler` with
//    Brass Boiler), through port `loseHp`, told as a `boiler` event.
// 5. The ash hears: one `highball` event for each highball this turn, the hand's included (`turn.highballs`, n the cars
//    that ran), and one `throw` event of `turn.thrown` when above 0. It hears these on a turn that ends the fight too.
// 6. The train as the foes' turn begins is kept (`turn.lineup`): a foe's word that names a car by its place reads it
//    (foes.ts `flatcarNamed`).
//
// Steps 2 to 4 stop once the fight is over. What a turn's end will do is this function on a copy (`payload.ts`
// `forecast`), so what is shown is what happens.

import type { Lay, TrainCtx, Whistle } from "../types.ts";
import { at } from "../types.ts";
import { settleFoes } from "./foes.ts";
import { layCost, swingOf } from "./payload.ts";
import { coupledFlatcars, fireCar, flatcarOf, freshRun, leave, newChain, runTrain } from "./run.ts";

/** The end of the turn on a payload, steps 1 to 5. */
export function whistle(ctx: TrainCtx, w: Whistle): void {
  const { s, port, t } = ctx;
  settleFoes(ctx);
  const lays = [...w.lays].sort((a, b) => a.flatcar - b.flatcar);
  if (!port.over() && lays.length + s.turn.laid.length > 0) {
    lays.forEach((lay, nth) => {
      const cost = layCost(ctx, lay.card, nth);
      if (cost > 0) port.spendEnergy(cost);
      couple(ctx, lay);
    });
    if (t.firesAtCoupling) {
      s.run = freshRun();
      const chain = newChain(ctx, "hand");
      // Those laid over a loaded carriage in the turn are coupled already, and activate with the rest, front to back.
      const first = [...s.turn.laid, ...lays.map((l) => l.card)].sort((a, b) => (flatcarOf(ctx, a) ?? 0) - (flatcarOf(ctx, b) ?? 0));
      for (const card of first) {
        if (port.over()) break;
        const f = flatcarOf(ctx, card);
        if (f !== null) fireCar(ctx, f, { activated: false, by: null, how: "hand" }, chain);
      }
    }
    settleFoes(ctx);
  }
  if (w.highball && !port.over()) {
    port.spendEnergy(port.fittings().has("bigger_whistle") ? t.biggerWhistle : t.highball);
    highball(ctx);
    settleFoes(ctx);
  }
  if (!port.over() && s.turn.boilers > 0) {
    const every = port.fittings().has("brass_boiler") ? t.brassBoiler : t.boilerEvery;
    const n = s.turn.boilers * Math.floor(s.heat / every);
    if (n > 0) {
      // Told before the health it takes, which the chassis's line says: told after it with its number, one burn read as
      // two (T5 r1 finding 13).
      port.emit("boiler", n);
      port.loseHp(n, null);
    }
  }
  for (const n of s.turn.highballs) port.emit("highball", n);
  if (s.turn.thrown > 0) port.emit("throw", s.turn.thrown);
  s.turn.lineup = coupledFlatcars(ctx);
}

/** One laid card couples on its flatcar (step 2, without its first fire): a car already there goes to the hand. It pays nothing here. */
export function couple(ctx: TrainCtx, lay: Lay): void {
  const { s, port, t } = ctx;
  if (s.cars[at(lay.flatcar)] !== undefined) leave(ctx, lay.flatcar, "hand");
  port.couple(lay.card);
  s.cars[at(lay.flatcar)] = lay.card;
  if (t.carHit === "hold") s.holds[at(lay.flatcar)] = t.hold;
  port.emit("couple", 0, { card: lay.card, flatcar: lay.flatcar });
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

/** A highball: the whole train runs now, ignoring Drag and clearing it; its cars are added to `turn.highballs`. Its energy is the caller's. Returns the cars that ran. */
export function highball(ctx: TrainCtx): number {
  const n = runTrain(ctx, "highball");
  ctx.s.turn.highballs.push(n);
  return n;
}
