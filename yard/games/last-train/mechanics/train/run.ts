// The run (unit `fire`): the locomotive, each coupled car from flatcar 1 to the last, the caboose (synthesis 3.3, LN215),
// and what takes a car off the train (3.2). Pure over `TrainCtx`.
//
// - `runTrain`: a new run (`run` reset, the last whole run's `run.damage` kept as `s.lastRun` once it ends). The
//   locomotive fires first and does only what its fittings say: Cowbell (the first car to fire fires twice, the
//   second an activation), Big Stack (the first car that makes Heat makes `bigStack` more), Pressure Gauge (`gauge`
//   energy if the train holds cars of three paints), Ash Pan (each coupled Cinder makes `ashPan` Heat). Then each car in
//   flatcar order has its turn and fires its Coupled face once, but a car that sits out (`sitsOut`). A car a swap moved
//   behind the run after its turn has no second turn. The caboose's fittings act elsewhere (the payload, the whistle),
//   so it adds nothing to a run. Under `how: "highball"` no car sits out for Drag, and Drag is 0 after it. Returns the
//   cars that fired, each once however often it fired (a highball's Cinders count them).
// - `sitsOut`: a boarder stands on the car (a felled boarder stands nowhere), or, in the turn's run (`run`), it is among
//   the rearmost `s.drag` coupled cars. Drag holds the turn's run and what fires in it; a highball, a coupling's first
//   fire, a played card's fire and a loss outside a run (`hand`) ignore it.
// - `fireCar`: the car on the flatcar fires its Coupled face (`acts.ts` `doActs`), unless the flatcar is free, it sits
//   out, or (`activated`) the card `by` has already set it firing in this chain. A fire of a car that has
//   fired before this turn is a repeat (`turn.woke`): it adds 1 to `run.repeats` and `turn.repeats`. A Cinder coupled fires nothing (Ash Pan's Heat is the locomotive's). A fire that
//   took health sets off each awake car that hears `carHit`, once for the fire (Salvage Crew). Its `fire` event names
//   the flatcar the car stands on once its fire is done, which a second rod fired inside it may have changed.
// - The cap on chains (3.3, LN285 fork chain): a chain is what one car's own fire, one played card or one loss sets off,
//   and its root is that card. In a chain a card sets a given car firing at most once (`Chain.pairs`, keyed by root,
//   card and car). Under `chain: "none"` a fire made by an activation activates nothing, so the root is always the card
//   that fires and this is 3.3's rule as written: a card sets a given car firing at most once a run. Under `"loop"` an
//   activated fire activates too, and the key lets a Double Shift behind a Double Shift fire the car ahead again while
//   every chain still ends; a car a Coupling Rod fired fires no Coupling Rod (`acts.ts`).
// - `leave`: a car comes off its flatcar: knocked loose or uncoupled to the discard pile or the hand, or hooked (onto
//   `s.hook`; its card stays where it stood). The flatcar is free again; a boarder on it stays aboard and boards
//   nothing; its Hold goes. Its card's `on lost` acts run (Dead Man's Switch: every other car fires, each an
//   activation), even on a run it sits out. Returns its card's uid.
// - `freshRun`, `freshTurn`: the tallies as a run and a turn start.
//
// Events (port `emit`, `about` the card and its flatcar from 1; `words.ts` `TRAIN_TELLS` tells each): `fire` once a car's
// fire is done (n: the health it took; its flatcar where it stands then), `run` once the turn's run is done (n: the cars
// that fired), `loose`, `uncouple` and `hook` (a car left to the discard pile, the hand, the hook; n 0), or `pull` for
// the Devil's. `acts.ts` emits `heat` and `swap`; `whistle.ts` emits
// `couple`, `boiler`, `highball` and `throw`; `foes.ts` emits `drag`, `board`, `drop`, `build` and `sendOff`.

import type { CardData, CarName, RunTally, TrainCtx, TurnTally } from "../types.ts";
import { at, carNamed } from "../types.ts";
import { doActs, hear } from "./acts.ts";

/** Where a fire stands to Drag: the turn's run (Drag holds), a highball, or anything outside a run (a coupling's first fire, a played card, a loss). */
export type Pace = "run" | "highball" | "hand";

/**
 * What one call's fires share, from a run's start to its end, or for one played card or one loss outside a run. It
 * lives for the call and is never state: every run starts its own.
 * - `pairs`: "root>card>car" for each activated fire made: a card sets a given car firing at most once in a chain.
 * - `cars`: the cars (card uids) that fired.
 * - `bigStack`: Big Stack is bolted on and no car has made Heat in this run yet (a run's locomotive only).
 */
export type Chain = { readonly pairs: Set<string>; readonly cars: Set<number>; readonly how: Pace; bigStack: boolean };

/** The locomotive's id where a fire names the card that set it off (Cowbell's second fire). */
export const LOCOMOTIVE = -1;

export function newChain(ctx: TrainCtx, how: Pace): Chain {
  return { pairs: new Set(), cars: new Set(), how, bigStack: how !== "hand" && ctx.port.fittings().has("big_stack") };
}

export function freshRun(): RunTally {
  return { fired: {}, repeats: 0, heatBy: {}, damage: {} };
}

export function freshTurn(): TurnTally {
  return { woke: [], laid: [], drawn: 0, drawnPast: 0, repeats: 0, boilers: 0, highballs: [], thrown: 0, third: [], played: 0, named: [], hitFoes: [], lineup: null };
}

/** The flatcars with a car on them, front to back. */
export function coupledFlatcars(ctx: TrainCtx): number[] {
  const s = ctx.s;
  return Object.keys(s.cars)
    .map(Number)
    .filter((f) => s.cars[at(f)] !== undefined)
    .sort((a, b) => a - b);
}

/** The flatcar a card is coupled on, or null. */
export function flatcarOf(ctx: TrainCtx, card: number): number | null {
  for (const f of coupledFlatcars(ctx)) if (ctx.s.cars[at(f)] === card) return f;
  return null;
}

/** A card's tier as its data indexes it. */
export const tierOf = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/** A card's train data and tier, or null for a Cinder or a card that carries none. */
export function dataOfCard(ctx: TrainCtx, card: number): { readonly data: CardData; readonly tier: 0 | 1 } | null {
  const c = ctx.port.card(card);
  if (c.cinder) return null;
  const data = ctx.data(c.key);
  return data === null ? null : { data, tier: tierOf(c.tier) };
}

/** Whether a foe stands on the board now. */
export function standing(ctx: TrainCtx, foe: number): boolean {
  return ctx.port.foes().some((f) => f.uid === foe);
}

/** The whole train runs (the turn's run after the draw, or a highball). Returns how many cars fired. */
export function runTrain(ctx: TrainCtx, how: "run" | "highball"): number {
  const { s, port, t } = ctx;
  s.run = freshRun();
  const chain = newChain(ctx, how);
  const fits = port.fittings();
  // The locomotive.
  if (!port.over()) {
    if (fits.has("pressure_gauge") && paintsOnTrain(ctx) >= 3) port.gainEnergy(t.gauge);
    if (fits.has("ash_pan")) s.heat += t.ashPan * coupledFlatcars(ctx).filter((f) => port.card(s.cars[at(f)]!).cinder).length;
  }
  // The cars, each in its turn.
  const hadTurn = new Set<number>();
  let first = true;
  for (let f = 1; f <= lastFlatcar(ctx); f++) {
    if (port.over()) break;
    const uid = s.cars[at(f)];
    if (uid === undefined || hadTurn.has(uid)) continue;
    hadTurn.add(uid);
    if (!fireCar(ctx, f, { activated: false, by: null, how }, chain)) continue;
    if (first) {
      first = false;
      if (fits.has("brass_bell") && s.cars[at(f)] === uid) fireCar(ctx, f, { activated: true, by: LOCOMOTIVE, root: LOCOMOTIVE, how }, chain);
    }
  }
  s.lastRun = { ...s.run.damage };
  if (how === "highball") s.drag = 0;
  else port.emit("run", chain.cars.size);
  return chain.cars.size;
}

/** Whether the car on this flatcar sits out now: a boarder on it, or Drag in the turn's run. False for a free flatcar. */
export function sitsOut(ctx: TrainCtx, flatcar: number, how: Pace): boolean {
  const s = ctx.s;
  if (s.cars[at(flatcar)] === undefined) return false;
  const boarder = s.boarders[at(flatcar)];
  if (boarder !== undefined && standing(ctx, boarder)) return true;
  if (how !== "run" || s.drag <= 0) return false;
  return coupledFlatcars(ctx).slice(-s.drag).includes(flatcar);
}

/**
 * The car on this flatcar fires once. `by`: the card whose act set it firing (null for the run's own order or a
 * coupling's first fire); `root`: the card that began the chain (the car itself when not activated; `by` when not
 * given). `chain`: the call's shared memory, new when not given. Returns whether it fired.
 */
export function fireCar(
  ctx: TrainCtx,
  flatcar: number,
  fire: { readonly activated: boolean; readonly by: number | null; readonly how: Pace; readonly root?: number },
  chain: Chain = newChain(ctx, fire.how),
): boolean {
  const { s, port } = ctx;
  if (port.over()) return false;
  const uid = s.cars[at(flatcar)];
  if (uid === undefined || sitsOut(ctx, flatcar, chain.how)) return false;
  const card = dataOfCard(ctx, uid);
  if (card === null) return false;
  const root = fire.activated ? (fire.root ?? fire.by ?? uid) : uid;
  if (fire.activated) {
    const key = `${root}>${fire.by}>${uid}`;
    if (chain.pairs.has(key)) return false;
    chain.pairs.add(key);
  }
  // A repeat is one thing: a carriage that activates again in the same turn, by a card, a bell or a highball. Regression
  // (a player's look, 2026-12-21): Open Her Up ran every carriage a second time and none of them was a repeat, so a
  // Flywheel hit for 4 where the player had counted 8.
  if (s.turn.woke.includes(uid)) {
    s.run.repeats += 1;
    s.turn.repeats += 1;
  } else s.turn.woke.push(uid);
  s.run.fired[at(flatcar)] = (s.run.fired[at(flatcar)] ?? 0) + 1;
  chain.cars.add(uid);
  // A quiet `firing` names the car before its acts, so each hit after it is that card's (T5 r2, the strength measure's
  // `bold.strength-hidden`: 11% of the starter's damage named no card, a car's hits being told only after them; ask
  // T7-early-firing: the screen cannot tell a car's hits before its `fire`). It says no line (words.ts `TRAIN_TELLS`).
  port.emit("firing", 0, { card: uid, flatcar });
  const dealt = doActs(ctx, card.data.coupled[card.tier], { face: "coupled", card: uid, flatcar, activated: fire.activated, by: fire.by, root, heard: false }, chain);
  // A second Coupling Rod fired inside this fire can swap this car to another flatcar: the line names where it stands
  // now, and that car hears no `carHit` of its own (A1, examples-train's finding 2: "Car 2 fires." while it stood on 3).
  const now = flatcarOf(ctx, uid) ?? flatcar;
  port.emit("fire", dealt, { card: uid, flatcar: now });
  if (dealt > 0) hear(ctx, "carHit", now, chain);
  return true;
}

/**
 * A car leaves its flatcar, its card to `to`; its `on lost` acts run. Returns its card's uid, or null for a free
 * flatcar. `chain`: the run it leaves in, if any. `told`: the event it is told by, where a foe's word took it (the
 * Devil's `pull`); else by where it went.
 */
export function leave(ctx: TrainCtx, flatcar: number, to: "discard" | "hand" | "hook", chain?: Chain, told?: string): number | null {
  const { s, port } = ctx;
  const k = at(flatcar);
  const uid = s.cars[k];
  if (uid === undefined) return null;
  delete s.cars[k];
  delete s.boarders[k];
  delete s.holds[k];
  if (to === "discard") port.toDiscard(uid);
  else if (to === "hand") port.toHand(uid);
  else s.hook.push(uid);
  port.emit(told ?? (to === "discard" ? "loose" : to === "hand" ? "uncouple" : "hook"), 0, { card: uid, flatcar });
  if (s.weakest && !coupledFlatcars(ctx).some((f) => aimsWeakest(ctx, s.cars[at(f)]!))) s.weakest = false;
  const card = dataOfCard(ctx, uid);
  if (card !== null) {
    for (const act of card.data.coupled[card.tier]) {
      if (act.do !== "on" || act.hears !== "lost") continue;
      doActs(ctx, act.then, { face: "coupled", card: uid, flatcar, activated: false, by: null, root: uid, heard: false }, chain ?? newChain(ctx, "hand"));
    }
  }
  return uid;
}

/** The flatcar a car name means from a car (`ahead`, `behind`) or for the train (`rear`, `front`), or null when there is none: the next car, not the next flatcar (types.ts `carNamed`). */
export function carAt(ctx: TrainCtx, name: CarName, from: number | null): number | null {
  return carNamed(coupledFlatcars(ctx), name, from);
}

/** The last flatcar a run visits: the train's, or a car standing past it. */
function lastFlatcar(ctx: TrainCtx): number {
  return Math.max(ctx.s.flatcars, ...coupledFlatcars(ctx));
}

/** How many paints the coupled cars hold (Pressure Gauge). */
function paintsOnTrain(ctx: TrainCtx): number {
  const paints = new Set<string>();
  for (const f of coupledFlatcars(ctx)) {
    const card = dataOfCard(ctx, ctx.s.cars[at(f)]!);
    if (card !== null) paints.add(card.data.paint);
  }
  return paints.size;
}

/** Whether a coupled card aims the train at the weakest foe (a Semaphore). */
function aimsWeakest(ctx: TrainCtx, card: number): boolean {
  const c = dataOfCard(ctx, card);
  return c !== null && c.data.coupled[c.tier].some((a) => a.do === "aim" && a.at === "weakest");
}
