// The end of the turn (a "whistle" in the code), and what couples a card. `whistle` does the payload's turn end in this
// order, each step but the last two stopping once the fight is over:
//
// 1. The foes are settled. From here until the next turn starts the turn is ending: what the train draws and gains is
//    kept for the next turn (types.ts `Promised`).
// 2. The laid cards couple, front to back, each paying its lay unless it was laid and paid for in the turn; then each
//    fires once, front to back, in a pass of their own that Drag does not hold, with those laid over a loaded carriage in
//    the turn, and is heard (`coupled`). The foes are settled.
// 3. The lever. A highball: its energy, then the whole train runs again. Wide open: its energy, every car is set alight,
//    then that same pass. The foes are settled.
// 4. What listens for the end of the turn hears it (`turnEnd`). The foes are settled.
// 5. Runaway Boiler's burn: for each clause, 1 damage for every `boilerEvery` Heat left.
// 6. The fires: each alight car's count falls by 1, and those at 0 burn up, front to back. Each comes off the train to the
//    discard pile (it answers its own loss) and then every foe takes `burnUp`, the car's own. One that can't be destroyed
//    or never burns up stays, and its fire goes out.
// 7. The Cinders in the hand burn, each heard by the train, and `held` says how many: the ash bills them. The foes are
//    settled.
// 8. What the ash bills is told, on a turn that ends the fight too: `highball` for each highball of the turn (n the cars
//    that ran) and `throw` for the Cinders acts threw. Then what waits for the next turn: `later`, `laterEnergy` and
//    `laterBlock`.
// 9. The train as the foes' turn begins is kept (`turn.lineup`), which their words read, and what cards played left for
//    this turn is over, but for what keeps the hand, which core asks for next.
//
// What a turn's end will do is this function on a copy (`payload.ts` `forecastOn`), so what is shown is what happens.

import type { Lay, TrainCtx, Whistle } from "../types.ts";
import { at } from "../types.ts";
import { burnCinder } from "./family/load.ts";
import { settleFoes } from "./foes.ts";
import { happens } from "./hear.ts";
import { holding, reaches, useUp } from "./holds.ts";
import { layCost, leverCost, swingOf } from "./payload.ts";
import type { Chain } from "./run.ts";
import { climb, coupledFlatcars, fireCar, flatcarOf, freshRun, leave, light, newChain, runTrain } from "./run.ts";
import { strike } from "./strike.ts";

/** The end of the turn on a payload. */
export function whistle(ctx: TrainCtx, w: Whistle): void {
  const { s, port } = ctx;
  settleFoes(ctx);
  s.turn.ending = "laid";
  if (!port.over()) coupleLaid(ctx, w.lays);
  if (!port.over() && w.lever !== "end") {
    s.turn.ending = "lever";
    port.spendEnergy(leverCost(ctx, w.lever));
    if (w.lever === "wide") fireTrain(ctx);
    highball(ctx);
    settleFoes(ctx);
  }
  s.turn.ending = "end";
  if (!port.over()) {
    happens(ctx, "turnEnd", {}, newChain("hand"));
    settleFoes(ctx);
  }
  if (!port.over()) burnBoiler(ctx);
  if (!port.over()) burnCars(ctx);
  if (!port.over()) burnHand(ctx);
  for (const n of s.turn.highballs) port.emit("highball", n);
  if (s.turn.thrown > 0) port.emit("throw", s.turn.thrown);
  if (!port.over() && s.next.draw > 0) port.emit("later", s.next.draw);
  if (!port.over() && s.next.energy > 0) port.emit("laterEnergy", s.next.energy);
  if (!port.over() && s.next.block > 0) port.emit("laterBlock", s.next.block);
  s.turn.lineup = coupledFlatcars(ctx).map((f) => s.cars[at(f)]!);
  s.lasting = s.lasting.filter((l) => l.till !== "turnEnd" || (l.rule.do === "while" && l.rule.what === "keepHand"));
}

/** Step 2. */
function coupleLaid(ctx: TrainCtx, payload: readonly Lay[]): void {
  const { s, port, t } = ctx;
  const told = new Set(s.laid.map((l) => l.card));
  const lays = [...s.laid, ...payload].sort((a, b) => a.flatcar - b.flatcar);
  s.laid = [];
  if (lays.length + s.turn.swung.length === 0) return;
  for (const lay of lays) {
    if (!told.has(lay.card)) payLay(ctx, lay.card);
    couple(ctx, lay);
  }
  // Each card once, though one laid over, taken off and laid again was laid twice.
  const first = [...new Set([...s.turn.swung, ...lays.map((l) => l.card)])].sort((a, b) => (flatcarOf(ctx, a) ?? 0) - (flatcarOf(ctx, b) ?? 0));
  if (t.firesAtCoupling) s.run = freshRun();
  const chain = newChain("hand");
  for (const card of first) settleIn(ctx, card, t.firesAtCoupling ? holding(ctx, "laidTimes", 1) : 0, chain);
  settleFoes(ctx);
}

/** A lay is paid for: what it costs, or a use of what makes it free. */
export function payLay(ctx: TrainCtx, card: number): number {
  const cost = layCost(ctx, card, 0);
  if (cost > 0) ctx.port.spendEnergy(cost);
  else useUp(ctx, "freeLays");
  return cost;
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

/** Wide open: every car not alight yet is set alight, told first with how many. */
function fireTrain(ctx: TrainCtx): void {
  const cold = coupledFlatcars(ctx).filter((f) => ctx.s.alight[String(ctx.s.cars[at(f)])] === undefined);
  ctx.port.emit("wide", cold.length);
  for (const f of cold) light(ctx, f);
}

/** Step 5, told before the health it takes, which the chassis's own line says. */
function burnBoiler(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const n = s.turn.boilers * Math.floor(s.heat / holding(ctx, "boilerEvery", t.boilerEvery));
  if (n <= 0) return;
  port.emit("boiler", n);
  port.loseHp(n, null);
}

/** Step 6. A car another's loss took off, or put out, or lit, since the count has nothing to burn up now. */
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
    if (f === null || s.alight[String(uid)] === undefined || port.over()) continue;
    if (staysOn(ctx, f)) {
      delete s.alight[String(uid)];
      port.emit("out", 0, { card: uid, flatcar: f });
      continue;
    }
    leave(ctx, f, "discard", undefined, "burnUp");
    const last = { at: { face: "played", card: uid, target: null } as const, chain: newChain("hand"), about: null, dealt: 0, took: 0 };
    for (const foe of port.foes().map((x) => x.uid)) {
      if (port.over()) break;
      strike(ctx, last, foe, t.burnUp);
    }
    settleFoes(ctx);
  }
}

/** Whether a car whose time is up stays: it can't be destroyed, it never burns up, or it is one of the first this fight that don't. */
function staysOn(ctx: TrainCtx, flatcar: number): boolean {
  if (reaches(ctx, "safe", flatcar) || reaches(ctx, "fireproof", flatcar)) return true;
  const { used } = ctx.s.fight;
  if ((used["spareFires"] ?? 0) >= holding(ctx, "spareFires", 0)) return false;
  used["spareFires"] = (used["spareFires"] ?? 0) + 1;
  return true;
}

/** Step 7, but under the ash's arm `stay`, where a held Cinder goes to the discard pile with the hand. */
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

/** A card couples on its flatcar, without its first fire: a car already there goes to the hand, and the cab's cows climb aboard the new one. It pays nothing here. */
export function couple(ctx: TrainCtx, lay: Lay): void {
  const { s, port, t } = ctx;
  // The new card leaves the hand first, so a hand of ten has a place for the old one.
  port.couple(lay.card);
  if (s.cars[at(lay.flatcar)] !== undefined) leave(ctx, lay.flatcar, "hand");
  s.cars[at(lay.flatcar)] = lay.card;
  s.order.push(lay.card);
  if (t.carHit === "hold") s.holds[at(lay.flatcar)] = t.hold;
  port.emit("couple", 0, { card: lay.card, flatcar: lay.flatcar });
  const waiting = s.cab;
  s.cab = 0;
  climb(ctx, lay.flatcar, waiting);
}

/**
 * A card laid over a loaded carriage (`swingLay`), inside the turn: it costs its lay, couples there at once, and the old
 * card is back in the hand to play or lay this turn. It activates as the turn ends, as any laid card does.
 * Regression (a player's look, 2026-12-21): "the old card goes to your hand" happened as the turn ended, so the card was
 * discarded with the rest of the hand.
 */
export function swing(ctx: TrainCtx, payload: string): void {
  const lay = swingOf(payload);
  if (lay === null) throw new Error(`the train takes no act "${payload}" inside a turn`);
  payLay(ctx, lay.card);
  couple(ctx, lay);
  ctx.s.turn.swung.push(lay.card);
  settleFoes(ctx);
}

/**
 * A highball: the whole train runs now, ignoring Drag and clearing it, and once more for each of `morePasses`. The cars
 * of its first pass are the ash's to bill (`turn.highballs`), but for a `clean` one, which throws nothing. Its energy is
 * the caller's. Returns the cars that ran.
 */
export function highball(ctx: TrainCtx, clean = false): number {
  const n = runTrain(ctx, "highball");
  for (let i = holding(ctx, "morePasses", 0); i > 0 && !ctx.port.over(); i--) runTrain(ctx, "highball");
  if (!clean) ctx.s.turn.highballs.push(n);
  return n;
}
