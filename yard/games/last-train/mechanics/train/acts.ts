// The one interpreter of a card's acts (types.ts `Act` says what each does): its Played face as it is played, its Coupled
// face each time its car fires, and what a car does as it hears something or leaves. Pure over `TrainCtx`.
//
// - Where a hit lands: a Played face's on the card's target while it stands; a car's where the train aims (`aim.ts`),
//   read again at each hit, so a second hit goes on to the next foe once the first fells one. Every hit is an attack,
//   marks its foe hit this turn (the smoke lifts), and a car's counts in `run.damage` under its card.
// - Cows aboard add 1 each to every damage and Block number a Coupled face prints, each time it is dealt or gained:
//   before a tally multiplies it, to `per` of a blast, to a ram's multiplier (a ram that loses no Block: to its damage).
// - Cards drawn and energy gained go through run.ts `giveCards` and `giveEnergy`, which keep them for the next turn once
//   the turn is ending; they are drawn cards all the same, and the third is heard.
// - Heat a car makes is that car's this run (Bellows reads it) and is heard by the others; Heat made in a hearing is the
//   hearing car's and is heard by none; a Played face's, a doubling's and Ash Pan's is no car's.
// - `fire`, `fireAll`, `swap` and `again` are activations. Each asks the chain's rule once for the whole act (run.ts
//   `claim`), so "twice" is two. Only a Played face, a car's own fire and a loss set others firing, and an activated
//   fire under `chain: "loop"`; a hearing sets off nothing but its own `again`. A Coupling Rod fires no Coupling Rod
//   that a Coupling Rod fired.
// - What hears (`hear`): each awake car, front to back. A card played is heard once its effect is done; a Cinder burned,
//   once for each, before what the burning card does for it. A hearing that dealt damage is itself heard (`carHit`).
// - Every act stops once the fight is over.

import type { Act, Hears, Tally, TrainCtx } from "../types.ts";
import { at, carNamed, carsNamed } from "../types.ts";
import { aimOf } from "./aim.ts";
import { settleFoes } from "./foes.ts";
import type { Chain } from "./run.ts";
import { carAt, claim, climb, coupledFlatcars, dataOfCard, fireCar, flatcarOf, giveCards, giveEnergy, leave, light, newChain, sitsOut, standing } from "./run.ts";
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

/** A card is played: it counts among the turn's cards at once, its Played face is done at its tier, and then it is heard. */
export function playCard(ctx: TrainCtx, card: number, target: number | null): void {
  ctx.s.turn.played += 1;
  const c = dataOfCard(ctx, card);
  if (c !== null) doActs(ctx, c.data.played[c.tier], { face: "played", card, target });
  settleFoes(ctx);
  hear(ctx, "cardPlayed", null);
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

/**
 * Every awake coupled car that hears `hears` does its `then`, front to back, the car at `from` excluded. The third card is
 * heard once a turn, and `cardPlayed` only for as many of the turn's cards as the car listens to (`first`).
 */
export function hear(ctx: TrainCtx, hears: Exclude<Hears, "lost">, from: number | null, chain: Chain = newChain(ctx, "hand")): void {
  const { s, port } = ctx;
  for (const uid of coupledFlatcars(ctx).flatMap((f) => (f === from ? [] : [s.cars[at(f)]!]))) {
    if (port.over()) return;
    // By its card: what one car does as it hears can move or take off the next.
    const f = flatcarOf(ctx, uid);
    const c = dataOfCard(ctx, uid);
    if (f === null || c === null || sitsOut(ctx, f, chain.how)) continue;
    const thens = c.data.coupled[c.tier].flatMap((a) => (a.do === "on" && a.hears === hears && s.turn.played <= (a.first ?? Infinity) ? [a.then] : []));
    if (thens.length === 0) continue;
    if (hears === "thirdDraw" || hears === "thirdPast") {
      if (s.turn.third.includes(String(uid))) continue;
      s.turn.third.push(String(uid));
    }
    let dealt = 0;
    for (const then of thens) dealt += doActs(ctx, then, { face: "coupled", card: uid, flatcar: f, activated: false, by: null, root: uid, heard: true }, chain);
    if (dealt > 0 && hears !== "carHit") hear(ctx, "carHit", flatcarOf(ctx, uid), chain);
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
  const cows = cowsOf(ctx, d);
  switch (act.do) {
    case "hit": {
      let felled = false;
      for (let i = 0; i < (act.times ?? 1) && !port.over(); i++) felled = hitOne(ctx, d, act.n + cows) || felled;
      if (felled && act.fells !== undefined) doAll(ctx, act.fells, d);
      return;
    }
    case "hitAll":
      hitEvery(ctx, d, act.n + cows);
      return;
    case "hitPer": {
      const n = (act.n + cows) * tally(ctx, act.per);
      if (act.all === true) hitEvery(ctx, d, n);
      else hitOne(ctx, d, n);
      return;
    }
    case "blast": {
      const spent = act.part === "all" ? s.heat : act.part === "half" ? Math.floor(s.heat / 2) : Math.min(s.heat, act.part);
      s.heat -= spent;
      hitOne(ctx, d, spent * (act.per + cows) + (act.plus ?? 0));
      return;
    }
    case "ram": {
      const b = port.block();
      if (act.lose === "none") {
        hitOne(ctx, d, Math.floor((b * act.bps) / 10000) + cows);
        return;
      }
      const lost = act.lose === "all" ? b : Math.floor(b / 2);
      if (lost <= 0) return;
      port.loseBlock(lost);
      hitOne(ctx, d, Math.floor((lost * (act.bps + 10000 * cows)) / 10000));
      return;
    }
    case "flag": {
      if (act.all === true) {
        for (const f of port.foes()) port.flag(f.uid, act.n);
        return;
      }
      const foe = targetOf(ctx, d);
      if (foe !== null) port.flag(foe, act.n);
      return;
    }
    case "block":
      port.gainBlock(act.n + cows);
      return;
    case "blockPer": {
      const n = (act.n + cows) * tally(ctx, act.per);
      if (n > 0) port.gainBlock(n);
      return;
    }
    case "draw":
      drawCards(ctx, d, act.n);
      return;
    case "drawPer":
      drawCards(ctx, d, act.n * tally(ctx, act.per));
      return;
    case "energy":
      giveEnergy(ctx, act.n);
      return;
    case "heat":
      makeHeat(ctx, d, act.n, act.ifAhead);
      return;
    case "heatPer":
      makeHeat(ctx, d, act.n * tally(ctx, act.per), undefined);
      return;
    case "doubleHeat": {
      const more = s.heat * ((act.by ?? 2) - 1);
      if (more > 0) port.emit("heat", more, aboutOf(d));
      s.heat += more;
      return;
    }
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
      const f = carAt(ctx, act.car, fromOf(d));
      if (f !== null) activate(ctx, d, [s.cars[at(f)]!], act.times ?? 1);
      return;
    }
    case "fireAll": {
      const others = coupledFlatcars(ctx)
        .map((f) => s.cars[at(f)]!)
        .filter((uid) => uid !== d.at.card);
      activate(ctx, d, others, act.times ?? 1);
      return;
    }
    case "swap": {
      if (!mayFire(ctx, d)) return;
      const [a, b] = swapPair(coupledFlatcars(ctx), act.which, fromOf(d));
      if (a !== null && b !== null) swapCars(ctx, a, b);
      if (!act.fire) return;
      // The two cars swapped, each where it stands when its turn to fire comes, so a swap the first one's fire makes moves
      // neither out of its fire nor another car into it (the rod's own car among them).
      const both = activate(ctx, d, [a, b].flatMap((f) => (f === null ? [] : [s.cars[at(f)]!])), 1);
      if (act.again !== true) return;
      const near = coupledFlatcars(ctx).find((f) => both.includes(s.cars[at(f)]!));
      if (near !== undefined) fireBy(ctx, d, s.cars[at(near)]!);
      return;
    }
    case "again": {
      // A car that heard something activates itself, the root of a chain of its own.
      const f = flatcarOf(ctx, d.at.card);
      if (d.at.face !== "coupled" || !d.at.heard || f === null) return;
      fireCar(ctx, f, { activated: true, by: d.at.card, root: d.at.card, how: "hand" });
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
      // A Played face's only: a run starts no run.
      if (d.at.face === "played") highball(ctx, act.clean === true);
      return;
    case "cows":
      climb(ctx, act.on === "self" ? flatcarOf(ctx, d.at.card) : carAt(ctx, act.on, fromOf(d)), act.n);
      return;
    case "light": {
      const from = fromOf(d);
      const cars = act.which === "rear" ? coupledFlatcars(ctx).slice(-act.n) : act.which === "ahead" ? [carAt(ctx, "ahead", from)] : [carAt(ctx, "ahead", from), carAt(ctx, "behind", from)];
      for (const f of cars) if (f !== null) light(ctx, f);
      return;
    }
    case "burn": {
      const cinders = port.hand().filter((c) => c.cinder);
      if (cinders.length === 0) {
        if (act.else !== undefined) doAll(ctx, act.else, d);
        return;
      }
      for (const c of act.n === "all" ? cinders : cinders.slice(0, 1)) {
        if (port.over()) return;
        burnCinder(ctx, c.uid, d.chain);
        doAll(ctx, act.each, d);
      }
      return;
    }
    case "throw":
      s.turn.thrown += act.n;
      return;
    case "if":
      doAll(ctx, (act.when.is === "heat" ? s.heat >= act.when.n : s.turn.repeats > 0) ? act.then : (act.else ?? []), d);
      return;
    case "on":
      return;
  }
}

/** One Cinder in the hand burns away, whatever burned it, and each car that hears one does its `then`. */
export function burnCinder(ctx: TrainCtx, cinder: number, chain: Chain = newChain(ctx, "hand")): void {
  ctx.port.burn(cinder);
  ctx.port.emit("burned", 1, { card: cinder });
  hear(ctx, "burned", null, chain);
}

/** The count a card reads (types.ts `Tally`). */
function tally(ctx: TrainCtx, per: Tally): number {
  const { s } = ctx;
  const above0 = (r: Readonly<Record<string, number>>): number[] => Object.values(r).filter((n) => n > 0);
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
    case "cardsPlayed":
      return s.turn.played;
    case "heatCars":
      return above0(s.run.heatBy).length;
    case "heatRun":
      return above0(s.run.heatBy).reduce((a, b) => a + b, 0);
    case "hitCars":
      return above0(s.run.damage).length;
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

/** What an event of this face is about: its card, and its flatcar if it is a car. */
const aboutOf = (d: Doing): { readonly card: number; readonly flatcar?: number } => (d.at.face === "coupled" ? { card: d.at.card, flatcar: d.at.flatcar } : { card: d.at.card });

/** The cows aboard this car: none for a Played face. */
const cowsOf = (ctx: TrainCtx, d: Doing): number => (d.at.face === "coupled" ? (ctx.s.cows[String(d.at.card)] ?? 0) : 0);

/** Whether this face may fire cars now: a Played face and a car's own fire may; a hearing's `then` never; an activated fire only under `chain: "loop"`. */
function mayFire(ctx: TrainCtx, d: Doing): boolean {
  if (d.at.face === "played") return true;
  if (d.at.heard) return false;
  return !d.at.activated || ctx.t.chain === "loop";
}

/**
 * This face's card sets cars firing, by their cards: the whole round `times` times, each car asked the chain's rule once,
 * as its first turn comes. Returns the cars it may fire.
 */
function activate(ctx: TrainCtx, d: Doing, cars: readonly number[], times: number): number[] {
  if (!mayFire(ctx, d)) return [];
  const mine: number[] = [];
  for (const uid of cars) {
    if (rodOnRod(ctx, d, uid) || !claim(ctx, uid, d.at.card, rootOf(d), d.chain)) continue;
    mine.push(uid);
    fireBy(ctx, d, uid);
  }
  for (let i = 1; i < times; i++) for (const uid of mine) fireBy(ctx, d, uid);
  return mine;
}

/** The car fires once by this face's card, wherever it stands by now; nothing for one that has left. */
function fireBy(ctx: TrainCtx, d: Doing, card: number): void {
  const f = flatcarOf(ctx, card);
  if (f !== null) fireCar(ctx, f, { activated: true, by: d.at.card, root: rootOf(d), how: d.chain.how }, d.chain);
}

const rootOf = (d: Doing): number => (d.at.face === "played" ? d.at.card : d.at.root);

/** A car a Coupling Rod fired fires no Coupling Rod. */
const rodOnRod = (ctx: TrainCtx, d: Doing, target: number): boolean => d.at.face === "coupled" && d.at.by !== null && isRod(ctx, d.at.by) && isRod(ctx, target);

/** Whether a card is a Coupling Rod: its acts at its tier swap cars and fire them. The locomotive and the fire are none. */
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

/** The foe an act names: a Played face's target while it stands, else where the train aims. */
const targetOf = (ctx: TrainCtx, d: Doing): number | null => (d.at.face === "played" && d.at.target !== null && standing(ctx, d.at.target) ? d.at.target : aimOf(ctx));

/** A hit of n on one foe (a car's carries on under `overflow: "carry"`). Returns whether it felled one. */
function hitOne(ctx: TrainCtx, d: Doing, n: number): boolean {
  let left = n;
  let felled = false;
  const past: number[] = [];
  while (left > 0 && !ctx.port.over()) {
    const foe = past.length === 0 ? targetOf(ctx, d) : aimOf(ctx, past);
    if (foe === null) break;
    const took = strike(ctx, d, foe, left);
    if (standing(ctx, foe)) break;
    felled = true;
    if (d.at.face === "played" || ctx.t.overflow !== "carry") break;
    left -= took;
    past.push(foe);
  }
  return felled;
}

/** A hit of n on every foe standing. */
function hitEvery(ctx: TrainCtx, d: Doing, n: number): void {
  if (n <= 0) return;
  for (const foe of ctx.port.foes().map((f) => f.uid)) {
    if (ctx.port.over()) return;
    if (standing(ctx, foe)) strike(ctx, d, foe, n);
  }
}

/** One hit through the port: the foe is marked hit this turn, and a car's hit adds what it took to its damage this run. */
function strike(ctx: TrainCtx, d: Doing, foe: number, n: number): number {
  const { s } = ctx;
  const took = ctx.port.hit(foe, n, d.at.card, true);
  if (!s.turn.hitFoes.includes(foe)) s.turn.hitFoes.push(foe);
  if (d.at.face === "coupled") {
    const k = String(d.at.card);
    s.run.damage[k] = (s.run.damage[k] ?? 0) + took;
  }
  d.dealt += took;
  return took;
}

/** Draws, counted this turn; the third card drawn, and the third past the hand, are heard. */
function drawCards(ctx: TrainCtx, d: Doing, n: number): void {
  const { s } = ctx;
  const drawn = s.turn.drawn;
  const past = s.turn.drawnPast;
  const drew = giveCards(ctx, n);
  s.turn.drawn += drew;
  s.turn.drawnPast += drew;
  if (drawn < 3 && s.turn.drawn >= 3) hear(ctx, "thirdDraw", null, d.chain);
  if (past < 3 && s.turn.drawnPast >= 3) hear(ctx, "thirdPast", null, d.chain);
}

/** Heat made: a car's is counted as its own this run, reads the car ahead (`ifAhead`), takes Big Stack's, and is heard. */
function makeHeat(ctx: TrainCtx, d: Doing, base: number, ifAhead: number | undefined): void {
  const { s, t } = ctx;
  let n = base;
  if (d.at.face === "coupled") {
    if (ifAhead !== undefined) {
      const ahead = carAt(ctx, "ahead", d.at.flatcar);
      if (ahead !== null && (s.run.heatBy[String(s.cars[at(ahead)])] ?? 0) > 0) n += ifAhead;
    }
    if (!d.at.heard && d.chain.bigStack && n > 0) {
      n += t.bigStack;
      d.chain.bigStack = false;
    }
  }
  if (n <= 0) return;
  s.heat += n;
  ctx.port.emit("heat", n, aboutOf(d));
  if (d.at.face !== "coupled") return;
  const k = String(d.at.card);
  s.run.heatBy[k] = (s.run.heatBy[k] ?? 0) + n;
  if (!d.at.heard) hear(ctx, "carHeat", d.at.flatcar, d.chain);
}
