// The pass: the locomotive, then each coupled car from flatcar 1 to the last (a "run" in the code), and what a car takes
// with it when it comes off the train. Pure over `TrainCtx`.
//
// - `runTrain`: a fresh run tally, the pass's start heard, the coupled Cinders' Heat, then each car in its turn fires its
//   Couple side, but one that sits out or rests (family/pass.ts `sitOut`: told to miss one turn of its own). In its own turn a car may fire again, each time a repeat from a root of
//   its own: one that is `twice` for the locomotive (`LOCOMOTIVE`, Cowbell's), and any car alight (`FIRE`). A car a swap
//   moved behind the pass after its turn has no second turn. A highball ignores Drag and leaves it 0.
// - `sitsOut`: a standing boarder is on the car, or, in the turn's own pass, it is one of the rearmost `drag` cars. A
//   highball, a coupling's first fire, a played card's fire and a loss outside a pass (`hand`) ignore Drag. Between the
//   draw and the pass (`start`) nothing sets such a car off, and it hears what happens (hear.ts).
// - A chain is what one car's own fire, one played card, one loss or one answer sets off, and its root is that card. In a
//   chain a card sets a given car firing at most once: `claim` asks that once for an act, however many times the act then
//   fires the car. Under `chain: "none"` a fire made by an activation activates nothing; under `"loop"` it does, and
//   `claim` is what ends every chain (family/pass.ts keeps two Coupling Rods from firing each other).
// - `leave`: the one way off the train, however a car goes. Its fire goes out, a foe's copy of it goes, it answers its own loss with its cows still
//   counted, then its cows climb: onto the next car behind, else ahead, else into the cab. Then the rest hear it.
//
// What a pass remembers of a car is kept by its card, never its flatcar: a Coupling Rod swaps cars inside a pass.
//
// Events (`about` the card and its flatcar): `firing` before a car's acts, `fire` once they are done (n the health they
// took, the flatcar it stands on then), `run` once the turn's pass is done (n the cars that fired); `loose`, `uncouple`,
// `hook`, `pull` or `burnUp` as a car leaves; `light`, `cows` and `cab` (types.ts).

import type { Act, RunTally, TrainCtx, TurnTally } from "../types.ts";
import { at } from "../types.ts";
import { doActs } from "./acts.ts";
import { copyGoes } from "./foe-words/copies.ts";
import { answer, happens, hear, tallied } from "./hear.ts";
import type { Held } from "./holds.ts";
import { held, holding, holdsNow, stays, wear } from "./holds.ts";
import { isBack } from "./lays.ts";
import { isBoxcar, sideOf, worksAtNow } from "./side.ts";
import { standing } from "./strike.ts";
import { carAt, carriages, coupledFlatcars, flatcarOf } from "./who.ts";
import { tellsTheirs } from "./whose.ts";

export { dataOfCard, tierOf } from "./side.ts";
export { standing } from "./strike.ts";
export { carAt, coupledFlatcars, flatcarOf } from "./who.ts";

/** Where a fire stands to Drag: between the draw and the turn's run, or in that run (Drag holds), a highball, or anything outside a run (a coupling's first fire, a played card, a loss). */
export type Pace = "start" | "run" | "highball" | "hand";

/**
 * What one call's fires share, from a run's start to its end, or for one played card or one loss outside a run. It
 * lives for the call and is never state: every run starts its own.
 * - `pairs`: "root>card>car" for each activation made (`claim`). `deaf`: the listeners whose answer is under way.
 * - `coupled`: the cards that have activated as they coupled (couple.ts `settleIn`), the answers' chains with it.
 * - `pass`: what a pass and all it sets off share: the cars (card uids) that fired, those whose own turn in it has come
 *   (`had`), those that missed it for having been told to (`missed`), whether no car has made Heat in it yet (`cold`: a `firstHeat` is still to come; never outside a pass), and the
 *   cars that sit out the pass after it (`rest`; null outside a pass, where the next one is the one to miss).
 */
export type Chain = { readonly pairs: Set<string>; readonly deaf: ReadonlySet<string>; readonly coupled: Set<number>; readonly how: Pace; readonly pass: { readonly cars: Set<number>; readonly had: Set<number>; readonly missed: Set<number>; cold: boolean; readonly rest: Set<number> | null } };

/** What stands where a fire names the card that set it off, when no card did: the locomotive (Cowbell's second fire), and the fire on an alight car (its own second). */
export const LOCOMOTIVE = -1;
export const FIRE = -2;
/** What stands there for a fitting that sets a car off. */
export const FITTING = -3;

/** The turn ends a car lit in the player's own turn has, and one a foe lit. */
const LIT_BY_YOU = 2;
export const LIT_BY_FOE = 1;

/**
 * The cows a carriage has room for. A herd that breeds from what is there doubles with every activation (Calving Season),
 * and each cow is heard as it climbs aboard: with no end to them a long fight, or the twelve turns the measuring players
 * price, came to millions.
 */
export const COWS_MOST = 99;

export function newChain(how: Pace): Chain {
  const inPass = how === "run" || how === "highball";
  return { pairs: new Set(), deaf: new Set(), coupled: new Set(), how, pass: { cars: new Set(), had: new Set(), missed: new Set(), cold: inPass, rest: inPass ? new Set() : null } };
}

export function freshRun(): RunTally {
  return { fired: {}, heatBy: {}, damage: {}, blockBy: {} };
}

export function freshTurn(): TurnTally {
  return {
    count: {},
    asked: {},
    used: {},
    acted: {},
    since: {},
    cards: [],
    less: {},
    back: null,
    kept: [],
    laid: [],
    heat: 0,
    spent: 0,
    swung: [],
    boilers: 0,
    highballed: 0,
    hitFoes: [],
    reached: {},
    hits: null,
    lineup: null,
    newest: null,
    aimed: false,
    ending: null,
    counted: false,
    stops: false,
    landing: null,
  };
}

/** The whole train runs (the turn's run after the draw, or a highball). Returns how many cars fired. */
export function runTrain(ctx: TrainCtx, how: "run" | "highball"): number {
  const { s, port } = ctx;
  s.run = freshRun();
  const chain = newChain(how);
  // The locomotive.
  if (!port.over()) happens(ctx, "pass", {}, chain);
  // The cars, each in its turn.
  const { had, missed } = chain.pass;
  let nth = 0;
  for (let f = 1; f <= lastFlatcar(ctx); f++) {
    if (port.over()) break;
    const uid = s.cars[at(f)];
    if (uid === undefined || had.has(uid)) continue;
    had.add(uid);
    if (rests(ctx, uid, f)) {
      missed.add(uid);
      continue;
    }
    if (!fireCar(ctx, f, { activated: false, by: null, how }, chain)) continue;
    nth += 1;
    const twice = goesTwice(ctx, uid, nth, how);
    if (twice !== null) {
      tellsTheirs(ctx, twice, uid, flatcarOf(ctx, uid) ?? f);
      again(ctx, uid, LOCOMOTIVE, 1, chain);
    }
    if (s.alight[String(uid)] !== undefined) again(ctx, uid, FIRE, holding(ctx, "alightTimes", 2) - 1, chain);
  }
  for (const uid of chain.pass.rest ?? []) if (flatcarOf(ctx, uid) !== null) missNext(ctx, uid);
  // What a card or an answer left for this pass is over with it.
  s.lasting = s.lasting.filter((l) => l.till !== "pass");
  s.lastRun = { ...s.run.damage };
  s.lastBlock = { ...s.run.blockBy };
  if (how === "highball") s.drag = 0;
  else port.emit("run", chain.pass.cars.size);
  return chain.pass.cars.size;
}

/** A car will miss the next turn of its own that comes to it, once however often it is told. */
export function missNext(ctx: TrainCtx, uid: number): void {
  if (!ctx.s.resting.includes(uid)) ctx.s.resting.push(uid);
}

/** Whether a car told to sit out (`missNext`) misses this turn of its own: it does so once. */
function rests(ctx: TrainCtx, uid: number, flatcar: number): boolean {
  const { s, port } = ctx;
  if (!s.resting.includes(uid)) return false;
  s.resting = s.resting.filter((x) => x !== uid);
  port.emit("rest", 0, { card: uid, flatcar });
  return true;
}

/** The rule by which the car that has just had its turn, the `nth` to fire in this pass, fires twice in it (`twice`), or null: `{ first: n }` is the first n to fire, the `rear` one of a train of one is the front one, and one said of a Highball is of no other pass. */
function goesTwice(ctx: TrainCtx, uid: number, nth: number, how: "run" | "highball"): Held<"twice">["rule"] | null {
  return held(ctx, "twice").find((h) => {
    const { who, in: only } = h.rule;
    if (only !== undefined && only !== how) return false;
    if (typeof who === "object" && "first" in who) return nth <= who.first;
    if (who === "rear" && coupledFlatcars(ctx).length === 1) return false;
    return carriages(ctx, who, h).some((f) => ctx.s.cars[at(f)] === uid);
  })?.rule ?? null;
}

/** The car fires `times` more in its own turn of a pass, from a root that is no card's. */
function again(ctx: TrainCtx, uid: number, root: typeof LOCOMOTIVE | typeof FIRE, times: number, chain: Chain): void {
  if (!claim(ctx, uid, root, root, chain)) return;
  for (let i = 0; i < times; i++) {
    const f = flatcarOf(ctx, uid);
    if (f !== null) fireCar(ctx, f, { activated: true, by: root, root, how: chain.how }, chain);
  }
}

/** Whether the car on this flatcar sits out now: a boarder on it, or Drag as the turn starts and in its run. False for a free flatcar. */
export function sitsOut(ctx: TrainCtx, flatcar: number, how: Pace): boolean {
  const s = ctx.s;
  if (s.cars[at(flatcar)] === undefined) return false;
  const boarder = s.boarders[at(flatcar)];
  if (boarder !== undefined && standing(ctx, boarder) && !holdsNow(ctx, "worksBoarded")) return true;
  if ((how !== "run" && how !== "start") || s.drag <= 0) return false;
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
 * `side`: what it does this once, where that is not its own (the new Cinders of a `couple`). `chain`: the call's shared
 * memory, new when not given. Returns whether it fired.
 */
export function fireCar(
  ctx: TrainCtx,
  flatcar: number,
  fire: { readonly activated: boolean; readonly by: number | null; readonly how: Pace; readonly root?: number; readonly side?: readonly Act[] | null },
  chain: Chain = newChain(fire.how),
): boolean {
  const { s, port } = ctx;
  if (port.over()) return false;
  const uid = s.cars[at(flatcar)];
  if (uid === undefined || sitsOut(ctx, flatcar, chain.how)) return false;
  const side = fire.side ?? sideOf(ctx, uid);
  if (side === null) return false;
  const root = fire.activated ? (fire.root ?? fire.by ?? uid) : uid;
  // A repeat is one thing: a carriage that activates again in the same turn, by a card, a bell or a highball. Regression
  // (a player's look, 2026-12-21): Open Her Up ran every carriage a second time and none of them was a repeat, so a
  // Flywheel hit for 4 where the player had counted 8.
  const k = String(uid);
  const times = (s.turn.acted[k] ?? 0) + 1;
  s.turn.acted[k] = times;
  const repeat = times > 1 ? tallied(ctx, "repeat") : null;
  const repeats = s.turn.count.repeat ?? 0;
  s.turn.since[k] = { n: repeats - (s.turn.since[k]?.of ?? 0), of: repeats };
  s.run.fired[k] = (s.run.fired[k] ?? 0) + 1;
  s.fight.worked[k] = (s.fight.worked[k] ?? 0) + 1;
  chain.pass.cars.add(uid);
  // Told before its acts, so each hit after it is that card's.
  port.emit("firing", fire.by === FIRE ? 1 : 0, { card: uid, flatcar });
  const dealt = doActs(ctx, side, { face: "coupled", card: uid, flatcar, activated: fire.activated, by: fire.by, root, heard: false }, chain);
  // A Coupling Rod fired inside this fire can have swapped this car to another flatcar: the line names where it stands
  // now.
  const now = flatcarOf(ctx, uid) ?? flatcar;
  port.emit("fire", dealt, { card: uid, flatcar: now });
  if (dealt > 0) happens(ctx, "dealt", { card: uid, flatcar: now, n: dealt }, chain);
  if (repeat !== null && !port.over()) hear(ctx, "repeat", { card: uid, flatcar: now, n: times }, repeat, chain);
  return true;
}

/**
 * A car leaves its flatcar, its card to `to`: it answers its own loss, then its cows climb, then the train hears it.
 * Returns its card's uid, or null for a free flatcar and for a carriage that can't be destroyed now (holds.ts `stays`). `chain`: the run
 * it leaves in, if any. `told`: the event it is told by where that is not said by where it went (the Devil's `pull`,
 * `burnUp`).
 */
export function leave(ctx: TrainCtx, flatcar: number, to: "discard" | "hand" | "hook", chain?: Chain, told?: string): number | null {
  const { s, port } = ctx;
  const k = at(flatcar);
  const uid = s.cars[k];
  if (uid === undefined || stays(ctx, flatcar)) return null;
  // What it does as it goes is what it did while it stood there: read before it comes off.
  const side = sideOf(ctx, uid);
  const tier = worksAtNow(ctx, uid);
  const card = String(uid);
  delete s.cars[k];
  delete s.boarders[k];
  delete s.holds[k];
  delete s.alight[card];
  if (isBoxcar(ctx, uid)) s.shut = [...(s.shut ?? []), flatcar];
  s.order = s.order.filter((x) => x !== uid);
  s.resting = s.resting.filter((x) => x !== uid);
  chain?.pass.rest?.delete(uid);
  if (s.dead?.includes(uid) === true) s.dead = s.dead.filter((x) => x !== uid);
  // One that came to stand by the play still under way is moved by core, as that ends (family/play.ts `goesTo`).
  if (to === "discard") {
    if (!port.playing(uid)) port.toDiscard(uid);
  } else if (to === "hand") {
    if (port.playing(uid)) s.turn.back = uid;
    else port.toHand(uid);
    if (!isBoxcar(ctx, uid)) isBack(ctx, uid);
  }
  // The hook keeps the cards it takes, and a boxcar is none.
  else if (!isBoxcar(ctx, uid)) s.hook.push(uid);
  const nth = tallied(ctx, "lost");
  const { fight } = s;
  fight.lostBy[card] = (fight.lostBy[card] ?? 0) + 1;
  fight.gone.push(uid);
  fight.lately += 1;
  if (s.turn.ending !== null) fight.ended += 1;
  delete fight.worn[card];
  if (fight.firstOn !== undefined) fight.firstOn = fight.firstOn.filter((x) => x !== uid);
  port.emit(told ?? (to === "discard" ? "loose" : to === "hand" ? "uncouple" : "hook"), 0, { card: uid, flatcar });
  copyGoes(ctx, uid, flatcar);
  const own = chain ?? newChain("hand");
  const about = { card: uid, flatcar, tier, ...(told === "burnUp" ? { by: "fire" as const } : {}) };
  if (side !== null) {
    const dealt = answer(ctx, side, { face: "coupled", card: uid, flatcar, activated: false, by: null, root: uid, heard: true }, card, "lost", about, nth, own);
    if (dealt > 0) happens(ctx, "dealt", { card: uid, flatcar: null, n: dealt }, own);
  }
  const cows = s.cows[card] ?? 0;
  delete s.cows[card];
  climb(ctx, carAt(ctx, "behind", flatcar) ?? carAt(ctx, "ahead", flatcar), cows, own);
  hear(ctx, "lost", about, nth, own);
  return uid;
}

/**
 * A foe's word destroys the carriage on this flatcar (`told`, its event). One that `holds` takes `wreck` damage of it, and
 * goes once it has taken its number in all. Returns whether it is gone; one that stands says what it took (`worn`).
 * Regression (a look at the Devil, 2026-12-23): nothing he did counted for a Cowlossus, so he took no carriage and never
 * climbed, for twelve turns.
 */
export function wreck(ctx: TrainCtx, flatcar: number, told: string): boolean {
  const { s, port, t } = ctx;
  const card = s.cars[at(flatcar)];
  if (card === undefined) return false;
  const { inAll, worn } = wear(ctx, flatcar);
  const n = Math.max(0, Math.min(t.wreck, inAll - worn));
  if (n > 0) s.fight.worn[String(card)] = worn + n;
  if (leave(ctx, flatcar, "discard", undefined, told) !== null) return true;
  port.emit("worn", n, { card, flatcar });
  return false;
}

/** n cows climb onto the car on this flatcar, as many as it has room for, and the rest into the cab, as all do with none there; each is heard as it climbs aboard. */
export function climb(ctx: TrainCtx, flatcar: number | null, n: number, chain?: Chain): void {
  if (n <= 0) return;
  const { s, port } = ctx;
  const uid = flatcar === null ? undefined : s.cars[at(flatcar)];
  if (flatcar === null || uid === undefined) {
    s.cab += n;
    port.emit("cab", n);
    return;
  }
  const there = s.cows[String(uid)] ?? 0;
  const aboard = Math.min(n, COWS_MOST - there);
  if (n > aboard) climb(ctx, null, n - aboard);
  if (aboard === 0) return;
  s.cows[String(uid)] = there + aboard;
  port.emit("cows", aboard, { card: uid, flatcar });
  const nth = tallied(ctx, "cowAboard", aboard);
  if (!port.uses("cowAboard")) return;
  for (let i = 0; i < aboard; i++) hear(ctx, "cowAboard", { card: uid, flatcar }, { turn: nth.turn + i, fight: nth.fight + i }, chain ?? newChain("hand"));
}

/**
 * The car on this flatcar is set alight, unless it is already or none stands there. `turns`: the turn ends it has, the
 * player's own unless given: two, or one once this turn's end has counted; more where a `burnLate` holds.
 */
export function light(ctx: TrainCtx, flatcar: number, turns: number = ctx.s.turn.counted ? LIT_BY_YOU - 1 : LIT_BY_YOU): void {
  const uid = ctx.s.cars[at(flatcar)];
  if (uid === undefined || ctx.s.alight[String(uid)] !== undefined) return;
  const lasts = turns + holding(ctx, "burnLate", 0);
  ctx.s.alight[String(uid)] = lasts;
  ctx.port.emit("light", lasts, { card: uid, flatcar });
}

/** Block the train gives, and what more each gain of it brings. `by`: the car that gained it, for the pass's count. */
export function giveBlock(ctx: TrainCtx, n: number, by: number | null = null): void {
  if (n <= 0) return;
  ctx.port.gainBlock(n + holding(ctx, "moreBlock", 0));
  if (by !== null) ctx.s.run.blockBy[String(by)] = (ctx.s.run.blockBy[String(by)] ?? 0) + n;
}

/** Energy the train gives: now, or as the turn ends for the next turn, told at once in the foes' turn (types.ts `next`). */
export function giveEnergy(ctx: TrainCtx, n: number): void {
  if (n <= 0) return;
  if (ctx.s.turn.ending === null) return ctx.port.gainEnergy(n);
  ctx.s.next.energy += n;
  if (ctx.s.turn.lineup !== null) ctx.port.emit("laterEnergy", n);
}

/** The last flatcar a run visits: the train's, or a car standing past it. */
export function lastFlatcar(ctx: TrainCtx): number {
  return Math.max(ctx.s.flatcars, ...coupledFlatcars(ctx));
}
