// The pass: the locomotive, then each coupled car from flatcar 1 to the last (a "run" in the code), and what a car takes
// with it when it comes off the train. Pure over `TrainCtx`.
//
// - `runTrain`: a fresh run tally, the locomotive's fittings (Pressure Gauge, once a turn; Ash Pan), then each car in its
//   turn fires its Coupled face, but one that sits out. In its own turn a car may fire again, each time a repeat from a
//   root of its own: the first car to fire, for Cowbell (`LOCOMOTIVE`), and any car alight (`FIRE`). A car a swap moved
//   behind the pass after its turn has no second turn. A highball ignores Drag and leaves it 0.
// - `sitsOut`: a standing boarder is on the car, or, in the turn's own pass, it is one of the rearmost `drag` cars. A
//   highball, a coupling's first fire, a played card's fire and a loss outside a pass (`hand`) ignore Drag.
// - A chain is what one car's own fire, one played card or one loss sets off, and its root is that card. In a chain a card
//   sets a given car firing at most once: `claim` asks that once for an act, however many times the act then fires the
//   car. Under `chain: "none"` a fire made by an activation activates nothing; under `"loop"` it does, and `claim` is what
//   ends every chain (acts.ts keeps two Coupling Rods from firing each other).
// - `leave`: the one way off the train, however a car goes. Its fire goes out, its `on lost` acts run with its cows still
//   counted, then its cows climb: onto the next car behind, else ahead, else into the cab.
//
// What a pass remembers of a car is kept by its card, never its flatcar: a Coupling Rod swaps cars inside a pass.
//
// Events (`about` the card and its flatcar): `firing` before a car's acts, `fire` once they are done (n the health they
// took, the flatcar it stands on then), `run` once the turn's pass is done (n the cars that fired); `loose`, `uncouple`,
// `hook`, `pull` or `burnUp` as a car leaves; `light`, `cows` and `cab` (types.ts).

import type { CardData, CarName, RunTally, TrainCtx, TurnTally } from "../types.ts";
import { at, carNamed } from "../types.ts";
import { doActs, hear } from "./acts.ts";

/** Where a fire stands to Drag: the turn's run (Drag holds), a highball, or anything outside a run (a coupling's first fire, a played card, a loss). */
export type Pace = "run" | "highball" | "hand";

/**
 * What one call's fires share, from a run's start to its end, or for one played card or one loss outside a run. It
 * lives for the call and is never state: every run starts its own.
 * - `pairs`: "root>card>car" for each activation made (`claim`).
 * - `cars`: the cars (card uids) that fired.
 * - `bigStack`: Big Stack is bolted on and no car has made Heat in this run yet (a run's locomotive only).
 */
export type Chain = { readonly pairs: Set<string>; readonly cars: Set<number>; readonly how: Pace; bigStack: boolean };

/** What stands where a fire names the card that set it off, when no card did: the locomotive (Cowbell's second fire), and the fire on an alight car (its own second). */
export const LOCOMOTIVE = -1;
export const FIRE = -2;

/** The turn ends a car lit in the player's own turn has, and one a foe lit. */
const LIT_BY_YOU = 2;
export const LIT_BY_FOE = 1;

export function newChain(ctx: TrainCtx, how: Pace): Chain {
  return { pairs: new Set(), cars: new Set(), how, bigStack: how !== "hand" && ctx.port.fittings().has("big_stack") };
}

export function freshRun(): RunTally {
  return { fired: {}, repeats: 0, heatBy: {}, damage: {} };
}

export function freshTurn(): TurnTally {
  return {
    woke: [],
    laid: [],
    drawn: 0,
    drawnPast: 0,
    repeats: 0,
    boilers: 0,
    highballs: [],
    thrown: 0,
    third: [],
    played: 0,
    named: [],
    hitFoes: [],
    lineup: null,
    gauged: false,
    aimed: false,
    ending: false,
    counted: false,
    stops: false,
  };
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
    if (fits.has("pressure_gauge") && !s.turn.gauged && paintsOnTrain(ctx) >= 3) {
      s.turn.gauged = true;
      giveEnergy(ctx, t.gauge);
    }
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
    if (first && fits.has("brass_bell")) again(ctx, uid, LOCOMOTIVE, chain);
    first = false;
    if (s.alight[String(uid)] !== undefined) again(ctx, uid, FIRE, chain);
  }
  s.lastRun = { ...s.run.damage };
  if (how === "highball") s.drag = 0;
  else port.emit("run", chain.cars.size);
  return chain.cars.size;
}

/** The car fires once more in its own turn of a pass, from a root that is no card's. */
function again(ctx: TrainCtx, uid: number, root: typeof LOCOMOTIVE | typeof FIRE, chain: Chain): void {
  if (!claim(ctx, uid, root, root, chain)) return;
  fireCar(ctx, flatcarOf(ctx, uid)!, { activated: true, by: root, root, how: chain.how }, chain);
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
 * Whether `by` may set this car firing in the chain of `root`, which it may once: asked once for an act, before its
 * fires, and spent by asking. A car off the train or sitting out is not asked for.
 */
export function claim(ctx: TrainCtx, card: number, by: number, root: number, chain: Chain): boolean {
  const flatcar = flatcarOf(ctx, card);
  if (ctx.port.over() || flatcar === null || sitsOut(ctx, flatcar, chain.how)) return false;
  const key = `${root}>${by}>${card}`;
  if (chain.pairs.has(key)) return false;
  chain.pairs.add(key);
  return true;
}

/**
 * The car on this flatcar fires once. `by`: what set it firing (null for the run's own order or a coupling's first
 * fire), which has asked `claim`; `root`: what began the chain (the car itself when not activated; `by` when not given).
 * `chain`: the call's shared memory, new when not given. Returns whether it fired.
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
  // A repeat is one thing: a carriage that activates again in the same turn, by a card, a bell or a highball. Regression
  // (a player's look, 2026-12-21): Open Her Up ran every carriage a second time and none of them was a repeat, so a
  // Flywheel hit for 4 where the player had counted 8.
  if (s.turn.woke.includes(uid)) {
    s.run.repeats += 1;
    s.turn.repeats += 1;
  } else s.turn.woke.push(uid);
  s.run.fired[String(uid)] = (s.run.fired[String(uid)] ?? 0) + 1;
  chain.cars.add(uid);
  // Told before its acts, so each hit after it is that card's.
  port.emit("firing", fire.by === FIRE ? 1 : 0, { card: uid, flatcar });
  const dealt = doActs(ctx, card.data.coupled[card.tier], { face: "coupled", card: uid, flatcar, activated: fire.activated, by: fire.by, root, heard: false }, chain);
  // A Coupling Rod fired inside this fire can have swapped this car to another flatcar: the line names where it stands
  // now, and it is that car that hears no `carHit` of its own.
  const now = flatcarOf(ctx, uid) ?? flatcar;
  port.emit("fire", dealt, { card: uid, flatcar: now });
  if (dealt > 0) hear(ctx, "carHit", now, chain);
  return true;
}

/**
 * A car leaves its flatcar, its card to `to`: its `on lost` acts run, then its cows climb. Returns its card's uid, or
 * null for a free flatcar. `chain`: the run it leaves in, if any. `told`: the event it is told by where that is not said
 * by where it went (the Devil's `pull`, `burnUp`).
 */
export function leave(ctx: TrainCtx, flatcar: number, to: "discard" | "hand" | "hook", chain?: Chain, told?: string): number | null {
  const { s, port } = ctx;
  const k = at(flatcar);
  const uid = s.cars[k];
  if (uid === undefined) return null;
  delete s.cars[k];
  delete s.boarders[k];
  delete s.holds[k];
  delete s.alight[String(uid)];
  if (to === "discard") port.toDiscard(uid);
  else if (to === "hand") port.toHand(uid);
  else s.hook.push(uid);
  port.emit(told ?? (to === "discard" ? "loose" : to === "hand" ? "uncouple" : "hook"), 0, { card: uid, flatcar });
  const card = dataOfCard(ctx, uid);
  if (card !== null) {
    const own = chain ?? newChain(ctx, "hand");
    for (const act of card.data.coupled[card.tier]) {
      if (act.do !== "on" || act.hears !== "lost") continue;
      const dealt = doActs(ctx, act.then, { face: "coupled", card: uid, flatcar, activated: false, by: null, root: uid, heard: false }, own);
      if (dealt > 0) hear(ctx, "carHit", null, own);
    }
  }
  const cows = s.cows[String(uid)] ?? 0;
  delete s.cows[String(uid)];
  climb(ctx, carAt(ctx, "behind", flatcar) ?? carAt(ctx, "ahead", flatcar), cows);
  return uid;
}

/** n cows climb onto the car on this flatcar, or into the cab with none there. */
export function climb(ctx: TrainCtx, flatcar: number | null, n: number): void {
  if (n <= 0) return;
  const { s, port } = ctx;
  const uid = flatcar === null ? undefined : s.cars[at(flatcar)];
  if (flatcar === null || uid === undefined) {
    s.cab += n;
    port.emit("cab", n);
    return;
  }
  s.cows[String(uid)] = (s.cows[String(uid)] ?? 0) + n;
  port.emit("cows", n, { card: uid, flatcar });
}

/**
 * The car on this flatcar is set alight, unless it is already or none stands there. `turns`: the turn ends it has, the
 * player's own unless given: two, or one once this turn's end has counted.
 */
export function light(ctx: TrainCtx, flatcar: number, turns: number = ctx.s.turn.counted ? LIT_BY_YOU - 1 : LIT_BY_YOU): void {
  const uid = ctx.s.cars[at(flatcar)];
  if (uid === undefined || ctx.s.alight[String(uid)] !== undefined) return;
  ctx.s.alight[String(uid)] = turns;
  ctx.port.emit("light", turns, { card: uid, flatcar });
}

/** Energy the train gives: now, or as the turn ends for the next turn, told at once in the foes' turn (types.ts `next`). */
export function giveEnergy(ctx: TrainCtx, n: number): void {
  if (n <= 0) return;
  if (!ctx.s.turn.ending) return ctx.port.gainEnergy(n);
  ctx.s.next.energy += n;
  if (ctx.s.turn.lineup !== null) ctx.port.emit("laterEnergy", n);
}

/** Cards the train draws: now, or as the turn ends for the next turn's draw. Returns how many count as drawn. */
export function giveCards(ctx: TrainCtx, n: number): number {
  if (n <= 0) return 0;
  if (!ctx.s.turn.ending) return ctx.port.draw(n);
  ctx.s.next.draw += n;
  if (ctx.s.turn.lineup !== null) ctx.port.emit("later", n);
  return n;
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
