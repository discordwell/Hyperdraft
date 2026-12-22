// The one interpreter of a card's acts (unit `fire`): its Played face as it is played, its Coupled face each time its car
// fires (types.ts `Act`; synthesis sections 3.3 to 3.6 and 4). Pure over `TrainCtx`: it reads and writes the fight only
// through the port, and the train's state through `ctx.s`.
//
// - A Played face's hits land on the card's target while it stands, else where the train aims (`aim.ts` `aimOf`). A
//   Coupled face's hits land where the train aims, read at each hit, so a car's second hit goes on to the next foe once
//   its first fells one. Under `overflow: "carry"` a car's hit past its foe's health goes on to the next foe in the aim.
//   Every train hit is an attack (a card that deals damage is an attack card).
// - Every hit marks its foe hit this turn (`turn.hitFoes`: the smoke lifts, 3.9). A coupled car's hit adds the health it
//   took to `run.damage[flatcar]`; a fire that took any sets off each awake car that hears `carHit` once (`run.ts`
//   `fireCar`).
// - `draw` counts each card drawn in `turn.drawn` and `turn.drawnPast`; as `turn.drawn` reaches 3 each awake car that
//   hears `thirdDraw` hears it, once a turn (`turn.third`); as `turn.drawnPast` reaches 3, `thirdPast`.
// - `heat` adds to `s.heat` and, coupled, to `run.heatBy[flatcar]`, with `ifAhead` when the car ahead (the next car
//   toward the locomotive) made Heat this run; the first car's in a run with Big Stack makes `bigStack` more; then each
//   other awake car that hears `carHeat` does its `then` (Stoker's Pride). Heat made while hearing is credited to the
//   hearing car's flatcar and sets off no hearing. A Played face's Heat is no car's. Heat made, or doubled, is told
//   (port `emit` "heat", n the Heat added, about the card).
// - `spend`: with `s.heat` at least `heat`, take it and do `then`; else do `else`. `blast`: spend all (or half, rounded
//   down) and deal `per` for each spent. `doubleHeat` doubles `s.heat` and makes no car's Heat (only `heat` does, as
//   the T3 simulation read it); `boiler` adds 1 to `turn.boilers`.
// - `fire`, `fireAll` and `swap` are activations (`run.ts` `fireCar` with `activated`). Under `chain: "none"` a fire
//   made by an activation does no `fire`, `fireAll` or `swap` of its own (3.3); under `chain: "loop"` it does, but a car
//   a Coupling Rod fired fires no Coupling Rod. A Coupling Rod is a card whose acts swap and fire. In a chain a card sets
//   a given car firing at most once (`run.ts`). A hearing's `then` fires nothing; a loss's (`on lost`) does.
// - `swap` (`swapPair`): `ends` swaps the front and rear cars; `sides` the next car ahead of this one and the next behind,
//   or, at an end of the train, the two cars nearest it (ask T7-early-rod-ends: the owner's "Swap two carriages.
//   Activate both." then holds wherever two other cars stand). A boarder and a Hold ride with their car, and the swap is
//   told (port `emit` "swap", `about` the nearer flatcar, n the other: the narration and the page's fold read it; A1
//   examples-train finding 2). With one car of the two, nothing swaps and `fire` fires that one. `fire` fires the two cars swapped, the nearer the locomotive
//   first, each on the flatcar it stands on as it fires.
// - `loose` and `uncouple` take a car off through `run.ts` `leave`; an `uncouple`'s `then` is done only when a car came off. `highball` (a Played face only): `whistle.ts`
//   `highball`, the hand's; a Coupled face's does nothing (a run starts no run).
// - `aim`: a Played `target` sets `s.aim` to the card's target; a Coupled `weakest` sets `s.weakest` (`leave` clears it
//   once no car with it stands).
// - `burn`: the Cinders in the hand (port `hand`, `cinder`), one or all, each burned (port `burn`) then `each`; none,
//   `else`. `throw` adds n to `turn.thrown`.
// - `on`: nothing when the car fires; its `then` runs when the car hears (`hear`) or, for `lost`, as it leaves (`leave`).
// - Every act stops once the fight is over (port `over`).

import type { Act, Tally, TrainCtx } from "../types.ts";
import { at, carNamed, carsNamed } from "../types.ts";
import { aimOf } from "./aim.ts";
import type { Chain } from "./run.ts";
import { carAt, coupledFlatcars, dataOfCard, fireCar, flatcarOf, leave, newChain, sitsOut, standing } from "./run.ts";
import { highball } from "./whistle.ts";

/**
 * Where an act is done: a Played face (its card and target), or a Coupled face (its card, its flatcar, whether an
 * activation fired it and the card whose act did, the card that began its chain, and whether it is a hearing's `then`
 * rather than a fire).
 */
export type ActAt =
  | { readonly face: "played"; readonly card: number; readonly target: number | null }
  | {
      readonly face: "coupled";
      readonly card: number;
      readonly flatcar: number;
      readonly activated: boolean;
      readonly by: number | null;
      readonly root: number;
      readonly heard: boolean;
    };

/** One face's acts under way: where, in which chain, and the health its hits took. */
type Doing = { readonly at: ActAt; readonly chain: Chain; dealt: number };

/** Does a face's acts in order. Returns the health its own hits took (a fire's, for `carHit`). */
export function doActs(ctx: TrainCtx, acts: readonly Act[], at: ActAt, chain: Chain = newChain(ctx, "hand")): number {
  const d: Doing = { at, chain, dealt: 0 };
  doAll(ctx, acts, d);
  return d.dealt;
}

/** A card's Played face at its tier, as it is played (the train's `cardOp` `play`). */
export function playCard(ctx: TrainCtx, card: number, target: number | null): void {
  const c = dataOfCard(ctx, card);
  if (c === null) return;
  doActs(ctx, c.data.played[c.tier], { face: "played", card, target }, newChain(ctx, "hand"));
}

/**
 * The turn's opening draw, heard as the turn's run hears it: once 3 cards are drawn, each car that hears `thirdDraw` and
 * does not sit out the run (Drag, a boarder) does its `then` (promise 6; T5 r1 finding 5: a Dining Car the screen said
 * sat out for Drag paid its energy, as the opening draw was heard outside the run). Its chain is the run's own pace and
 * makes no Big Stack Heat: the run that follows has its own.
 */
export function hearOpeningDraw(ctx: TrainCtx): void {
  if (ctx.s.turn.drawn >= 3) hear(ctx, "thirdDraw", null, { ...newChain(ctx, "run"), bigStack: false });
}

/** Every awake coupled car that hears `hears` does its `then` (in flatcar order), the car at `from` excluded; a car sitting out a run hears nothing but `lost`. */
export function hear(ctx: TrainCtx, hears: "carHit" | "thirdDraw" | "thirdPast" | "carHeat", from: number | null, chain: Chain = newChain(ctx, "hand")): void {
  const { s, port } = ctx;
  for (const f of coupledFlatcars(ctx)) {
    if (port.over()) return;
    const uid = s.cars[at(f)];
    if (f === from || uid === undefined || sitsOut(ctx, f, chain.how)) continue;
    const c = dataOfCard(ctx, uid);
    if (c === null) continue;
    const thens = c.data.coupled[c.tier].flatMap((a) => (a.do === "on" && a.hears === hears ? [a.then] : []));
    if (thens.length === 0) continue;
    if (hears === "thirdDraw" || hears === "thirdPast") {
      if (s.turn.third.includes(at(f))) continue;
      s.turn.third.push(at(f));
    }
    for (const then of thens) doActs(ctx, then, { face: "coupled", card: uid, flatcar: f, activated: false, by: null, root: uid, heard: true }, chain);
  }
}

function doAll(ctx: TrainCtx, acts: readonly Act[], d: Doing): void {
  for (const act of acts) {
    if (ctx.port.over()) return;
    doOne(ctx, act, d);
  }
}

function doOne(ctx: TrainCtx, act: Act, d: Doing): void {
  const { s, port } = ctx;
  switch (act.do) {
    case "hit":
      for (let i = 0; i < (act.times ?? 1) && !port.over(); i++) hitOne(ctx, d, act.n);
      return;
    case "hitAll":
      hitEvery(ctx, d, act.n);
      return;
    case "hitPer": {
      const n = act.n * tally(ctx, act.per);
      if (act.all === true) hitEvery(ctx, d, n);
      else hitOne(ctx, d, n);
      return;
    }
    case "blast": {
      const spent = act.part === "all" ? s.heat : Math.floor(s.heat / 2);
      s.heat -= spent;
      hitOne(ctx, d, spent * act.per);
      return;
    }
    case "ram":
      if (act.lose === "all") {
        const b = port.block();
        if (b <= 0) return;
        port.loseBlock(b);
        hitOne(ctx, d, Math.floor((b * act.bps) / 10000));
      } else if (port.block() >= act.lose) {
        port.loseBlock(act.lose);
        hitOne(ctx, d, act.hit);
      }
      return;
    case "block":
      if (act.n > 0) port.gainBlock(act.n);
      return;
    case "blockPer": {
      const n = act.n * tally(ctx, act.per);
      if (n > 0) port.gainBlock(n);
      return;
    }
    case "draw":
      drawCards(ctx, d, act.n);
      return;
    case "energy":
      if (act.n > 0) port.gainEnergy(act.n);
      return;
    case "heat":
      makeHeat(ctx, d, act.n, act.ifAhead);
      return;
    case "doubleHeat":
      if (s.heat > 0) ctx.port.emit("heat", s.heat, d.at.face === "coupled" ? { card: d.at.card, flatcar: d.at.flatcar } : { card: d.at.card });
      s.heat *= 2;
      return;
    case "boiler":
      s.turn.boilers += 1;
      return;
    case "spend":
      if (s.heat >= act.heat) {
        s.heat -= act.heat;
        doAll(ctx, act.then, d);
      } else if (act.else !== undefined) doAll(ctx, act.else, d);
      return;
    case "fire": {
      if (!mayFire(ctx, d)) return;
      const f = carAt(ctx, act.car, fromOf(d));
      if (f !== null) fireBy(ctx, d, f);
      return;
    }
    case "fireAll": {
      if (!mayFire(ctx, d)) return;
      const others = coupledFlatcars(ctx)
        .map((f) => s.cars[at(f)]!)
        .filter((uid) => uid !== d.at.card);
      for (const uid of others) {
        if (port.over()) return;
        const f = flatcarOf(ctx, uid);
        if (f !== null) fireBy(ctx, d, f);
      }
      return;
    }
    case "swap": {
      if (!mayFire(ctx, d)) return;
      const [a, b] = swapPair(coupledFlatcars(ctx), act.which, fromOf(d));
      if (a !== null && b !== null) swapCars(ctx, a, b);
      if (!act.fire) return;
      // "Activate both": the two cars swapped, each where it stands when its turn to fire comes, so a swap the first
      // one's fire makes moves neither out of its fire nor another car into it (the rod's own car among them).
      const both = [a, b].flatMap((f) => (f === null ? [] : [s.cars[at(f)]!]));
      for (const uid of both) {
        const f = flatcarOf(ctx, uid);
        if (f !== null && !port.over()) fireBy(ctx, d, f);
      }
      return;
    }
    case "loose": {
      const f = carAt(ctx, act.car, fromOf(d));
      if (f !== null) leave(ctx, f, "discard", d.chain);
      return;
    }
    case "uncouple": {
      const f = carAt(ctx, act.car, fromOf(d));
      if (f === null) return;
      leave(ctx, f, act.to, d.chain);
      if (act.then !== undefined) doAll(ctx, act.then, d);
      return;
    }
    case "highball":
      if (d.at.face === "played") highball(ctx);
      return;
    case "aim":
      if (act.at === "target" && d.at.face === "played" && d.at.target !== null) s.aim = d.at.target;
      if (act.at === "weakest" && d.at.face === "coupled") s.weakest = true;
      return;
    case "burn": {
      const cinders = port.hand().filter((c) => c.cinder);
      if (cinders.length === 0) {
        if (act.else !== undefined) doAll(ctx, act.else, d);
        return;
      }
      for (const c of act.n === "all" ? cinders : cinders.slice(0, 1)) {
        if (port.over()) return;
        port.burn(c.uid);
        doAll(ctx, act.each, d);
      }
      return;
    }
    case "throw":
      if (act.n > 0) s.turn.thrown += act.n;
      return;
    case "on":
      return;
  }
}

/** The count a card reads (types.ts `Tally`). */
function tally(ctx: TrainCtx, per: Tally): number {
  const { s } = ctx;
  switch (per) {
    case "repeatsRun":
      return s.run.repeats;
    case "repeatsTurn":
      return s.turn.repeats;
    case "drawnPast":
      return s.turn.drawnPast;
    case "named":
      return carsNamed(ctx.port.foes()).length;
    case "cinders":
      return ctx.port.hand().filter((c) => c.cinder).length;
  }
}

/**
 * The two flatcars a swap takes among the coupled ones, in flatcar order: `ends` the front and rear cars; `sides` the cars
 * either side of the swapping car at `from`, or with a car on one side only, the two nearest it on that side (ask
 * T7-early-rod-ends). With one car to take, `[that car, null]`: nothing swaps, and that car alone fires. With none, or a
 * `sides` swap from no car (a Played face), `[null, null]`. The one rule the act and a car's words where it stands read.
 */
export function swapPair(coupled: readonly number[], which: "ends" | "sides", from: number | null): readonly [number | null, number | null] {
  const pair = (x: number | null, y: number | null): readonly [number | null, number | null] => (x === null || y === null || x === y ? [x ?? y, null] : [Math.min(x, y), Math.max(x, y)]);
  if (which === "ends") return pair(carNamed(coupled, "front", null), carNamed(coupled, "rear", null));
  if (from === null) return [null, null];
  const ahead = carNamed(coupled, "ahead", from);
  const behind = carNamed(coupled, "behind", from);
  if (ahead !== null && behind !== null) return pair(ahead, behind);
  const near = ahead ?? behind;
  return near === null ? [null, null] : pair(near, carNamed(coupled, ahead === null ? "behind" : "ahead", near));
}

/** The car an act's car name is read from: the firing car's flatcar, or none for a Played face. */
function fromOf(d: Doing): number | null {
  return d.at.face === "coupled" ? d.at.flatcar : null;
}

/** Whether this face may fire cars now: a Played face and a car's own fire may; a hearing's `then` never; an activated fire only under `chain: "loop"`. */
function mayFire(ctx: TrainCtx, d: Doing): boolean {
  if (d.at.face === "played") return true;
  if (d.at.heard) return false;
  return !d.at.activated || ctx.t.chain === "loop";
}

/** The car on the flatcar fires, an activation by this face's card, in its chain. A car a Coupling Rod fired fires no Coupling Rod. */
function fireBy(ctx: TrainCtx, d: Doing, flatcar: number): void {
  const target = ctx.s.cars[at(flatcar)];
  if (target === undefined) return;
  if (d.at.face === "coupled" && d.at.by !== null && isRod(ctx, d.at.by) && isRod(ctx, target)) return;
  const root = d.at.face === "played" ? d.at.card : d.at.root;
  fireCar(ctx, flatcar, { activated: true, by: d.at.card, root, how: d.chain.how }, d.chain);
}

/** Whether a card is a Coupling Rod: its acts at its tier swap cars and fire them. The locomotive is none. */
function isRod(ctx: TrainCtx, card: number): boolean {
  if (card < 0) return false;
  const c = dataOfCard(ctx, card);
  return c !== null && [...c.data.played[c.tier], ...c.data.coupled[c.tier]].some((a) => a.do === "swap" && a.fire);
}

/** Two cars change flatcars, told as `swap` (`about` flatcar a, n flatcar b); a boarder and a Hold ride with their car. */
function swapCars(ctx: TrainCtx, a: number, b: number): void {
  const s = ctx.s;
  for (const rec of [s.cars, s.boarders, s.holds]) {
    const x = rec[at(a)];
    const y = rec[at(b)];
    if (y === undefined) delete rec[at(a)];
    else rec[at(a)] = y;
    if (x === undefined) delete rec[at(b)];
    else rec[at(b)] = x;
  }
  ctx.port.emit("swap", b, { flatcar: a });
}

/** A hit of n on one foe: a Played face's on its target while it stands, a car's where the train aims (carrying on under `overflow: "carry"`). */
function hitOne(ctx: TrainCtx, d: Doing, n: number): void {
  if (n <= 0) return;
  if (d.at.face === "played") {
    const target = d.at.target !== null && standing(ctx, d.at.target) ? d.at.target : aimOf(ctx);
    if (target !== null) strike(ctx, d, target, n);
    return;
  }
  let left = n;
  const past: number[] = [];
  while (left > 0 && !ctx.port.over()) {
    const foe = aimOf(ctx, past);
    if (foe === null) return;
    const took = strike(ctx, d, foe, left);
    if (ctx.t.overflow !== "carry" || standing(ctx, foe)) return;
    left -= took;
    past.push(foe);
  }
}

/** A hit of n on every foe standing. */
function hitEvery(ctx: TrainCtx, d: Doing, n: number): void {
  if (n <= 0) return;
  for (const foe of ctx.port.foes().map((f) => f.uid)) {
    if (ctx.port.over()) return;
    if (standing(ctx, foe)) strike(ctx, d, foe, n);
  }
}

/** One hit through the port: the foe is marked hit this turn, and a car's hit adds what it took to its flatcar's damage this run. */
function strike(ctx: TrainCtx, d: Doing, foe: number, n: number): number {
  const { s } = ctx;
  const took = ctx.port.hit(foe, n, d.at.card, true);
  if (!s.turn.hitFoes.includes(foe)) s.turn.hitFoes.push(foe);
  if (d.at.face === "coupled") {
    const k = at(d.at.flatcar);
    s.run.damage[k] = (s.run.damage[k] ?? 0) + took;
  }
  d.dealt += took;
  return took;
}

/** Draws through the port, counted this turn; the third card drawn, and the third past the hand, are heard. */
function drawCards(ctx: TrainCtx, d: Doing, n: number): void {
  if (n <= 0) return;
  const { s } = ctx;
  const drawn = s.turn.drawn;
  const past = s.turn.drawnPast;
  const drew = ctx.port.draw(n);
  s.turn.drawn += drew;
  s.turn.drawnPast += drew;
  if (drawn < 3 && s.turn.drawn >= 3) hear(ctx, "thirdDraw", null, d.chain);
  if (past < 3 && s.turn.drawnPast >= 3) hear(ctx, "thirdPast", null, d.chain);
}

/** Heat made: a car's credits its flatcar this run, reads the car ahead (`ifAhead`), takes Big Stack's, and is heard. */
function makeHeat(ctx: TrainCtx, d: Doing, base: number, ifAhead: number | undefined): void {
  const { s, t } = ctx;
  let n = base;
  if (d.at.face === "coupled") {
    if (ifAhead !== undefined) {
      const ahead = carAt(ctx, "ahead", d.at.flatcar);
      if (ahead !== null && (s.run.heatBy[at(ahead)] ?? 0) > 0) n += ifAhead;
    }
    if (!d.at.heard && d.chain.bigStack && n > 0) {
      n += t.bigStack;
      d.chain.bigStack = false;
    }
  }
  if (n <= 0) return;
  s.heat += n;
  // T5 r1 finding 9: a played Coal Shovel printed no Heat line, and a Heat car's fire said only "Car 1 fires."
  ctx.port.emit("heat", n, d.at.face === "coupled" ? { card: d.at.card, flatcar: d.at.flatcar } : { card: d.at.card });
  if (d.at.face !== "coupled") return;
  const k = at(d.at.flatcar);
  s.run.heatBy[k] = (s.run.heatBy[k] ?? 0) + n;
  if (!d.at.heard) hear(ctx, "carHeat", d.at.flatcar, d.chain);
}
