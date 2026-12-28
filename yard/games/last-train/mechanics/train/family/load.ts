// What a train carries and what becomes of it: Heat made and spent, Cinders burned and thrown, cows, fires, and the
// carriages that are destroyed.
//
// - Heat a carriage makes is that carriage's this pass (Bellows reads it). What it makes as it hears something is its own
//   too. A card's is nobody's, and so is a doubling's, which is Heat you have and not Heat made: `heatRun` and `heatTurn`
//   count neither, nor Heat that comes `back`.
// - A Cinder burned is heard, once for each, before what the card that burns it does for it.

import type { ActOf, TrainCtx, Who } from "../../types.ts";
import { SCALE_COUNTS, at, countOf } from "../../types.ts";
import type { Doing, Lines } from "../acts.ts";
import { aboutOf, amount, capped, cowsFor, cowsGiveOn, cowsGiving, cowsOf, doAll, fromOf } from "../acts.ts";
import { counted, cowsGive, inner, without } from "../face.ts";
import { happens } from "../hear.ts";
import { cowsAboard, goOut, holding, reaches } from "../holds.ts";
import type { Family, Part, Place, Saying } from "../rows.ts";
import type { Chain } from "../run.ts";
import { climb, leave, light, newChain } from "../run.ts";
import { LASTS, MADE, SIDE, aCarriage, alone, asMuch, carriagesOf, cinders, clause, cows, isCarName, numberWord, reach, times } from "../say.ts";
import { worksAtNow } from "../side.ts";
import { tallyRow } from "../table.ts";
import { carriages, coupledFlatcars, flatcarOf } from "../who.ts";
import { ALIGHT, COW, HAS_HEAT, MEANS, PRICE } from "../worth.ts";
import { howMany, severalOf } from "./pass.ts";
import { printedCost } from "./play.ts";

const above0 = (r: Readonly<Record<string, number>>): number[] => Object.values(r).filter((n) => n > 0);
/** The Cinders in the discard pile, the last to come at the end. */
export const cindersThere = (ctx: TrainCtx): readonly number[] => ctx.port.discarded().filter((uid) => ctx.port.card(uid).cinder);
/** The Cinders she has: those in the hand and those in the discard pile. */
export const cinderCount = (ctx: TrainCtx): number => ctx.port.hand().filter((c) => c.cinder).length + cindersThere(ctx).length;
/** The next of them to burn, the hand's first, then the last to come to the discard pile; null with none. */
const nextCinder = (ctx: TrainCtx): number | null => ctx.port.hand().find((c) => c.cinder)?.uid ?? cindersThere(ctx).at(-1) ?? null;
/** The cows aboard the train, by the head: none in the cab. */
const heads = (ctx: TrainCtx): number => Object.values(ctx.s.cows).reduce((a, b) => a + b, 0);
/** The cows aboard where a card counts them, in a typical fight. */
const HERD = 2;

// ---- Heat ----------------------------------------------------------------------------------------------------------

/** The act `heat`. */
function makeHeat(ctx: TrainCtx, a: ActOf<"heat">, d: Doing): void {
  const { s, port } = ctx;
  let n = amount(ctx, d, a, a.back === true ? 0 : cowsGiving(ctx, d));
  if (n <= 0) return;
  const car = d.at.face === "coupled" && a.back !== true ? d.at : null;
  if (car !== null) {
    if (!car.heard && d.chain.pass.cold) {
      n += holding(ctx, "firstHeat", 0);
      d.chain.pass.cold = false;
    }
    n *= holding(ctx, "moreHeat", 1);
  }
  s.heat += n;
  port.emit("heat", n, aboutOf(d));
  if (a.back === true) return;
  s.turn.heat += n;
  if (car === null) return;
  const k = String(car.card);
  s.run.heatBy[k] = (s.run.heatBy[k] ?? 0) + n;
}

const SHARES: Readonly<Record<string, string>> = { "1/2": "half", "1/3": "a third", "2/3": "two thirds" };
/** A share as a sentence opens with it: "half of it", "two thirds of it". */
function shareOfIt(n: number, every = 1): string {
  if (every === 1) return n === 1 ? "all of it" : `${times(n)} as much`;
  return `${SHARES[`${n}/${every}`] ?? `${n} in every ${every}`} of it`;
}

/** Heat that comes back: all or twice of what a count has a name for, a share of what was heard, else a number. */
function backSays(a: ActOf<"heat">, w: Saying): Part {
  if (a.per === "heard" && a.plus === undefined) return alone(`${shareOfIt(a.n, a.every)} comes back${a.up === true ? ", rounded up" : ""}`);
  const whole = a.per === undefined || a.every !== undefined || a.plus !== undefined ? undefined : tallyRow(a.per).whole;
  return whole === undefined ? counted(a, w, (n) => `${n} Heat comes back`) : alone(`gain back ${a.n === 1 ? "all" : times(a.n)} ${whole}`);
}

function heatSays(said: ActOf<"heat">, w: Saying): Part {
  if (said.back === true) return backSays(said, w);
  const a = { ...said, ...cowsGive(said, w) };
  if (a.per === "heatRun") return alone(a.plus === undefined ? `generate ${asMuch(a.n)} Heat as ${MADE}` : `generate ${a.plus} Heat, plus ${a.n === 1 ? "" : `${times(a.n)} `}what ${MADE}`);
  return counted(a, w, (n) => `generate ${n} Heat`);
}

/** The carriage ahead by its number, or nothing of it with none there. */
function heatThere(said: ActOf<"heat">, w: Saying, p: Place): Part | null {
  if (said.per !== "aheadHeat") return null;
  const a = cowsGive(said, w);
  const f = reach("ahead", p);
  return f === null ? clause(`generate ${a.plus ?? 0} Heat`) : alone(`generate ${a.plus ?? 0} Heat; ${(a.plus ?? 0) + a.n} if carriage ${f} just generated Heat`);
}

/** The act `multiply`. */
function multiply(ctx: TrainCtx, a: ActOf<"multiply">, d: Doing): void {
  if (a.what === "block") {
    const more = capped(ctx.port.block() * (a.by - 1));
    if (more > 0) ctx.port.gainBlock(more);
    return;
  }
  const more = capped(ctx.s.heat * (a.by - 1));
  if (more > 0) ctx.port.emit("heat", more, aboutOf(d));
  ctx.s.heat += more;
}

// ---- spending ------------------------------------------------------------------------------------------------------

const PURSE = {
  heat: { has: (ctx: TrainCtx) => ctx.s.heat, all: "spend all your Heat", upTo: "spend your Heat", half: "spend half your Heat", pay: (n: number) => `spend ${n} Heat` },
  block: { has: (ctx: TrainCtx) => ctx.port.block(), all: "lose all your Block", upTo: "lose your Block", half: "lose half your Block", pay: (n: number) => `lose ${n} Block` },
  energy: { has: (ctx: TrainCtx) => ctx.port.energy(), all: "spend all your energy", upTo: "spend your energy", half: "spend half your energy", pay: (n: number) => `spend ${n} energy` },
  scrip: { has: (ctx: TrainCtx) => ctx.port.money(), all: "pay all your money", upTo: "pay your money", half: "pay half your money", pay: (n: number) => `pay ${n} money` },
} as const;

/** Heat leaves the boiler: counted for the turn, and heard. */
export function spendHeat(ctx: TrainCtx, n: number, d: Doing): void {
  if (n <= 0) return;
  ctx.s.heat -= n;
  ctx.s.turn.spent += n;
  happens(ctx, "spent", { ...aboutOf(d), n }, d.chain);
}

/** The act `spend`. */
function spend(ctx: TrainCtx, a: ActOf<"spend">, d: Doing): void {
  const what = a.what ?? "heat";
  const has = PURSE[what].has(ctx);
  const fixed = typeof a.n === "number" && a.upTo !== true;
  const n = a.n === "all" ? has : a.n === "half" ? Math.floor(has / 2) : Math.min(a.n, has);
  d.took = fixed && has < Number(a.n) ? 0 : n;
  const paid = fixed ? has >= Number(a.n) : n > 0;
  if (paid && what === "heat") spendHeat(ctx, n, d);
  else if (paid && what === "block") ctx.port.loseBlock(n);
  else if (paid && what === "energy") ctx.port.spendEnergy(n);
  else if (paid) ctx.port.gainMoney(-n);
  doAll(ctx, (paid ? a.then : a.else) ?? [], d);
}

function spendSays(a: ActOf<"spend">, w: Saying): Part {
  const purse = PURSE[a.what ?? "heat"];
  const other = a.else === undefined ? "" : `; without it, ${without(a.then ?? [], a.else, w)}`;
  if (typeof a.n === "string") {
    const all = purse[a.n];
    return a.then === undefined && a.else === undefined ? alone(all) : alone(`${all} to ${inner(a.then ?? [], w)}${other}`);
  }
  if (a.upTo === true) return alone(`${purse.upTo}, up to ${a.n}${a.then === undefined ? "" : `, to ${inner(a.then, w)}${other}`}`);
  if (a.then === undefined && a.else === undefined) return alone(purse.pay(a.n));
  // 2026-12-13, LN216: the owner's Steam Hammer, "Spend 2 Heat to deal 12 damage."
  return alone(`${purse.pay(a.n)} to ${inner(a.then ?? [], w)}${other}`);
}

/** How much a typical `spend` finds, and how often a fixed one does. */
function spendWorth(a: ActOf<"spend">, v: Parameters<Family<"spend", never, never, never>["acts"]["spend"]["worth"]>[1]): number {
  const what = a.what ?? "heat";
  const mean = what === "heat" ? MEANS.heat : what === "block" ? MEANS.block : what === "energy" ? 1 : MEANS.money;
  const price = what === "block" ? PRICE.block : what === "energy" ? PRICE.energy : what === "scrip" ? PRICE.money : 0;
  const share = what === "heat" ? HAS_HEAT : 1;
  if (typeof a.n === "number" && a.upTo !== true) return v.either(what === "heat" ? HAS_HEAT : Math.min(1, mean / Math.max(1, a.n)), a.then ?? [], a.else) - price * a.n;
  const n = a.n === "all" ? mean : a.n === "half" ? Math.floor(mean / 2) : Math.min(a.n, mean);
  v.took = share * n;
  return v.acts(a.then ?? []) - price * n;
}

// ---- Cinders ---------------------------------------------------------------------------------------------------------

/** One Cinder burns away, whatever burned it, and is heard. */
export function burnCinder(ctx: TrainCtx, cinder: number, chain: Chain = newChain("hand")): void {
  ctx.port.burn(cinder);
  ctx.port.emit("burned", 1, { card: cinder });
  happens(ctx, "burned", { card: cinder }, chain);
}

/** The act `burn`. */
function burn(ctx: TrainCtx, a: ActOf<"burn">, d: Doing): void {
  // As many as there are as it begins: one that what hears a burn throws is not among them.
  const n = Math.min(a.n === "all" ? Infinity : 1, cinderCount(ctx));
  d.took = 0;
  if (n === 0) return doAll(ctx, a.else ?? [], d);
  let burned = 0;
  while (burned < n) {
    const cinder = ctx.port.over() ? null : nextCinder(ctx);
    if (cinder === null) break;
    burned += 1;
    burnCinder(ctx, cinder, d.chain);
    doAll(ctx, a.each, d);
  }
  d.took = burned;
}

function burnSays(a: ActOf<"burn">, w: Saying): Part {
  const other = a.else === undefined ? "" : `; without one, ${without(a.each, a.else, w)}`;
  if (a.n === 1) return alone(`burn a Cinder to ${inner(a.each, w)}${other}`);
  return alone((w.cinders ?? 0) > 1 ? `burn all ${w.cinders} Cinders you have` : "burn every Cinder you have", `${inner(a.each, w)} for each${other}`);
}

// ---- carriages, cows and fires -------------------------------------------------------------------------------------

/** The act `destroy`: the carriages named as the act begins, each wherever it stands when its turn comes. */
function destroy(ctx: TrainCtx, a: ActOf<"destroy">, d: Doing): void {
  const gone: Lines[] = [];
  let cost = 0;
  for (const uid of carriages(ctx, a.who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!)) {
    if (ctx.port.over()) return;
    const f = flatcarOf(ctx, uid);
    const tier = worksAtNow(ctx, uid);
    if (f === null || leave(ctx, f, a.to ?? "discard", d.chain) === null) continue;
    gone.push({ card: uid, flatcar: f, tier });
    cost += printedCost(ctx, uid);
  }
  d.took = gone.length;
  d.tookCost = cost;
  d.gone = gone;
  if (gone.length > 0) doAll(ctx, a.then ?? [], d);
}

const offWords = (a: ActOf<"destroy">, car: string): string => (a.to === "hand" ? `uncouple ${car} to your hand` : `destroy ${car}`);

function destroySays(a: ActOf<"destroy">, w: Saying): Part {
  const off = offWords(a, carriagesOf(a.who, w));
  return a.then === undefined ? clause(off) : alone(off, `if you do, ${inner(a.then, w)}`);
}

function destroyThere(a: ActOf<"destroy">, w: Saying, p: Place): Part | null {
  if (!isCarName(a.who)) return null;
  const f = reach(a.who, p);
  if (f === null) return alone(`no carriage ${SIDE[a.who]} to ${a.to === "hand" ? "uncouple" : "destroy"}`);
  const off = offWords(a, `carriage ${f}`);
  return clause(a.then === undefined ? off : `${off} and ${inner(a.then, w)}`);
}

/**
 * The act `cows`. How many climb aboard each carriage is read before any does: what one carriage hears as they climb can
 * put more aboard the next. Where a name reaches nobody they go to the cab; "each with a cow aboard" and "each that made
 * Heat" put none there.
 */
function putCows(ctx: TrainCtx, a: ActOf<"cows">, d: Doing): void {
  const cars = a.who === "cab" ? [] : carriages(ctx, a.who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!);
  if (cars.length === 0) {
    if (a.who !== "cowed" && a.who !== "heaters") climb(ctx, null, amount(ctx, d, a), d.chain);
    return;
  }
  for (const [uid, n] of cars.map((uid) => [uid, amount(ctx, { ...d, there: uid }, a)] as const)) {
    const f = flatcarOf(ctx, uid);
    if (f !== null) climb(ctx, f, n, d.chain);
  }
}

/** Cows that grow by those aboard already: "each carriage gains a cow for every cow aboard it". */
function gains(a: ActOf<"cows">, car: string): string {
  const per = a.every === undefined ? (car.startsWith("each") ? "every cow" : "each cow") : `every ${numberWord(a.every)} cows`;
  return `${car} gains ${cows(a.n)} for ${per} aboard it${a.least === undefined ? "" : `, and at least ${numberWord(a.least)}`}`;
}

/** The front few or the back few, where each of them gets as many: "each of your front two carriages". Null for any other name. */
function eachOf(who: Who): string | null {
  if (typeof who !== "object") return null;
  const [n, end] = "first" in who ? [who.first, "front"] : [who.last, "back"];
  return n === 1 ? null : `each of your ${numberWord(n)} ${end} carriages`;
}

function cowsSay(a: ActOf<"cows">, w: Saying, prev: { readonly do: string } | null): Part {
  if (a.per === "cowsThere" && a.who !== "cab") return alone(gains(a, a.who === "cowed" ? "each carriage" : carriagesOf(a.who, w)));
  if (a.who === "self" && a.per === undefined) {
    const climbs = `${cows(a.n)} ${a.n === 1 ? "climbs" : "climb"} aboard this carriage`;
    return alone(prev === null ? climbs : `then ${climbs}`);
  }
  const where = a.who === "cab" ? "in the cab" : `aboard ${eachOf(a.who) ?? carriagesOf(a.who, w)}`;
  const p = counted(a, w, (n) => `put ${cows(n)} ${where}`);
  return p.alone ? p : alone(p.clause);
}

function cowsThere(a: ActOf<"cows">, _w: Saying, p: Place): Part | null {
  if (!isCarName(a.who) || (a.per !== undefined && a.per !== "cowsThere")) return null;
  const f = reach(a.who, p);
  if (a.per === undefined) return alone(f === null ? `put ${cows(a.n)} in the cab` : `put ${cows(a.n)} aboard carriage ${f}`);
  if (f !== null) return alone(gains(a, `carriage ${f}`));
  // Aboard no carriage there are none to count.
  return alone(a.least === undefined ? `no carriage ${SIDE[a.who]} to gain a cow` : `put ${cows(a.least)} in the cab`);
}

/** The act `gather`: every cow of the train and the cab climbs there at once, but those there already. */
function gather(ctx: TrainCtx, a: ActOf<"gather">, d: Doing): void {
  const { s, port } = ctx;
  const to = a.who === "cab" ? null : (carriages(ctx, a.who, fromOf(d))[0] ?? null);
  const there = to === null ? null : String(s.cars[at(to)]!);
  let n = 0;
  if (there !== null) {
    n = s.cab;
    s.cab = 0;
  }
  for (const card of Object.keys(s.cows)) {
    if (card === there) continue;
    n += s.cows[card]!;
    delete s.cows[card];
  }
  if (n > 0) port.emit("gather", 0, to === null ? undefined : { card: s.cars[at(to)]!, flatcar: to });
  climb(ctx, to, n, d.chain);
}

function gatherThere(a: ActOf<"gather">, _w: Saying, p: Place): Part | null {
  if (!isCarName(a.who)) return null;
  const f = reach(a.who, p);
  return alone(f === null ? "every cow climbs into the cab" : `every cow climbs aboard carriage ${f}`);
}

/** The act `putOut`: every fire of the train goes out, front to back. */
function putOut(ctx: TrainCtx): void {
  const { s, port } = ctx;
  for (const flatcar of coupledFlatcars(ctx)) {
    const card = s.cars[at(flatcar)]!;
    if (s.alight[String(card)] === undefined) continue;
    delete s.alight[String(card)];
    port.emit("out", 0, { card, flatcar });
  }
}

function lightThere(a: ActOf<"light">, _w: Saying, p: Place): Part | null {
  if (a.who !== "sides" && a.who !== "ahead") return null;
  const lit = (a.who === "sides" ? (["ahead", "behind"] as const) : (["ahead"] as const)).flatMap((side) => reach(side, p) ?? []);
  if (lit.length === 0) return alone(`no carriage ${a.who === "sides" ? "either side of it" : SIDE.ahead} to set alight`);
  return clause(`set ${lit.length === 1 ? "carriage" : "carriages"} ${lit.join(" and ")} alight`);
}

/** What a carriage's words where it stands are said with, by its number (view.ts): the cows that count on it, whether they add to its Heat and its cards, and whether its fire goes out and leaves it. */
export function standsWith(ctx: TrainCtx): Readonly<Record<string, { readonly cows: number; readonly gives: boolean; readonly goesOut: boolean }>> {
  const out = goOut(ctx);
  return Object.fromEntries(Object.entries(ctx.s.cars).map(([flatcar, card]) => [flatcar, { cows: cowsFor(ctx, card), gives: cowsGiveOn(ctx, Number(flatcar)), goesOut: out.has(card) }]));
}

export const LOAD: Family<
  "heat" | "multiply" | "boiler" | "spend" | "burn" | "throw" | "destroy" | "cows" | "light" | "gather" | "putOut",
  "heat" | "heatRun" | "heatCars" | "aheadHeat" | "cinders" | "otherHeatCars" | "heatTurn" | "spentTurn" | "lostFight" | "lostSelf" | "lostLately" | "burnedFight" | "cows" | "cowCars" | "cowsThere" | "ownCows",
  "lost" | "burned" | "spent" | "cowAboard",
  "firstHeat" | "boilerEvery" | "fewerCinders" | "softCinders" | "moreHeat" | "burnLate" | "fireproof" | "spareFires" | "sharedHerd" | "cowsCount" | "cowsGive"
> = {
  acts: {
    heat: { does: makeHeat, says: heatSays, there: heatThere, worth: (a, v) => v.count(a) * PRICE.heat },
    multiply: {
      does: multiply,
      // 2026-12-13, LN217: the owner's Runaway Boiler, "Double your Heat."
      says: (a) => clause(`${a.by === 3 ? "triple" : "double"} your ${a.what === "heat" ? "Heat" : "Block"}`),
      worth: (a) => (a.by - 1) * (a.what === "heat" ? MEANS.heat * PRICE.heat : MEANS.block * PRICE.block),
      grows: (a) => (a.what === "heat" ? SCALE_COUNTS.heat : SCALE_COUNTS.block),
    },
    boiler: {
      does: (ctx) => void (ctx.s.turn.boilers += 1),
      // 2026-12-13, LN217: the owner's "Take 1 damage for every 5 Heat remaining at end of turn.", its 5 the tuning's.
      says: (_a, w) => alone(`take 1 damage for every ${w.t.boilerEvery} Heat remaining at end of turn`),
      worth: () => -1,
    },
    spend: {
      does: spend,
      says: spendSays,
      worth: spendWorth,
      // A fixed price grows with nothing.
      grows: (a) => (typeof a.n === "number" && a.upTo !== true ? undefined : a.what === undefined ? SCALE_COUNTS.heat : a.what === "block" ? SCALE_COUNTS.block : a.what === "energy" ? SCALE_COUNTS.energy : SCALE_COUNTS.money),
    },
    burn: {
      does: burn,
      says: burnSays,
      worth: (a, v) => {
        const has = Math.min(1, MEANS.cinders);
        const each = v.acts(a.each);
        const otherwise = v.acts(a.else ?? []);
        v.took = a.n === "all" ? MEANS.cinders : has;
        return v.took * each + (1 - has) * otherwise;
      },
      grows: (a) => (a.n === "all" ? SCALE_COUNTS.cinders : undefined),
    },
    throw: {
      does: (ctx, a) => {
        if (a.to === "hand") ctx.port.cinders(a.n);
        else ctx.port.drop(a.n);
      },
      says: (a) => clause(a.to === "hand" ? `put ${cinders(a.n)} in your hand` : `put ${cinders(a.n)} in your discard pile`),
      worth: (a) => -a.n,
    },
    destroy: {
      does: destroy,
      says: destroySays,
      there: destroyThere,
      worth: (a, v) => {
        v.took = howMany(a.who);
        return (a.to === "hand" ? 0 : -v.took) + v.acts(a.then ?? []);
      },
    },
    cows: { does: putCows, says: cowsSay, there: cowsThere, worth: (a, v) => v.count(a) * COW * (a.who === "cab" ? 1 : howMany(a.who)), grows: () => SCALE_COUNTS.cows },
    light: {
      does: (ctx, a, d) => {
        for (const f of carriages(ctx, a.who, fromOf(d))) light(ctx, f);
      },
      says: (a, w, prev) => {
        if (prev?.do === "tune" && "who" in prev && JSON.stringify(prev.who) === JSON.stringify(a.who)) return clause(`set ${severalOf(a.who) ? "them" : "it"} alight`);
        return clause(a.who === "all" ? "set your train alight" : `set ${carriagesOf(a.who, w)} alight`);
      },
      there: lightThere,
      // A carriage that lights its neighbours finds them alight every other time.
      worth: (a) => ALIGHT * (typeof a.who === "object" ? ("first" in a.who ? a.who.first : a.who.last) : a.who === "sides" ? 1 : a.who === "ahead" || a.who === "behind" ? 0.5 : howMany(a.who)),
    },
    gather: {
      does: gather,
      says: (a, w) => alone(a.who === "cab" ? "the cows go back to the cab" : `every cow climbs aboard ${carriagesOf(a.who, w)}`),
      there: gatherThere,
      // The herd is there already: gathered on one carriage it adds to that one's numbers alone.
      worth: (a) => (a.who === "cab" ? -HERD * COW : (HERD * COW) / 2),
      grows: (a) => (a.who === "cab" ? undefined : SCALE_COUNTS.cows),
    },
    // The carriage is kept, and its second activation is lost.
    putOut: { does: putOut, says: () => alone("put out every fire on your train"), worth: () => 1 },
  },
  tallies: {
    heat: { reads: (ctx) => ctx.s.heat, each: "Heat you have", many: "Heat you have", whole: "your Heat", asks: (least) => `if you have ${least} Heat or more`, mean: MEANS.heat, found: 0.2, grows: SCALE_COUNTS.heat },
    heatRun: {
      reads: (ctx) => above0(ctx.s.run.heatBy).reduce((a, b) => a + b, 0),
      each: `Heat ${MADE}`,
      asks: (least) => `if your train just generated ${least} Heat or more`,
      mean: 3,
      grows: SCALE_COUNTS.heatMade,
    },
    heatCars: {
      reads: (ctx) => above0(ctx.s.run.heatBy).length,
      each: "carriage that just generated Heat",
      asks: (least) => `if ${least === 1 ? "a carriage" : `${numberWord(least)} carriages`} just generated Heat`,
      mean: 1,
      grows: SCALE_COUNTS.heatMade,
    },
    aheadHeat: {
      reads: (ctx, d) => {
        const [ahead] = carriages(ctx, "ahead", fromOf(d));
        return ahead !== undefined && (ctx.s.run.heatBy[String(ctx.s.cars[at(ahead)])] ?? 0) > 0 ? 1 : 0;
      },
      each: null,
      asks: () => "if the carriage ahead just generated Heat",
      mean: 0.25,
      grows: SCALE_COUNTS.heatAhead,
    },
    cinders: {
      reads: cinderCount,
      each: "Cinder you have",
      many: "Cinders you have",
      asks: (least) => `if you have ${least === 1 ? "a Cinder" : `${numberWord(least)} Cinders`}`,
      mean: MEANS.cinders,
      grows: SCALE_COUNTS.cinders,
    },
    otherHeatCars: {
      reads: (ctx, d) => Object.entries(ctx.s.run.heatBy).filter(([card, n]) => n > 0 && (d.at.face !== "coupled" || card !== String(d.at.card))).length,
      each: "other carriage that just generated Heat",
      asks: (least) => `if ${least === 1 ? "another carriage" : `${numberWord(least)} other carriages`} just generated Heat`,
      mean: 0.7,
      grows: SCALE_COUNTS.heatMade,
    },
    heatTurn: {
      reads: (ctx) => ctx.s.turn.heat,
      each: "Heat generated this turn",
      many: "Heat generated this turn",
      asks: (least) => `if ${least} Heat or more has been generated this turn`,
      mean: 4,
      grows: SCALE_COUNTS.heatMade,
    },
    spentTurn: {
      reads: (ctx) => ctx.s.turn.spent,
      each: "Heat you've spent this turn",
      many: "Heat you've spent this turn",
      whole: "the Heat you've spent this turn",
      asks: (least) => `if you've spent ${least === 1 ? "Heat" : `${least} Heat or more`} this turn`,
      mean: 2,
      found: HAS_HEAT,
      grows: SCALE_COUNTS.spent,
    },
    lostFight: {
      reads: (ctx) => countOf(ctx.s.fight, "lost"),
      each: "carriage destroyed this fight",
      many: "carriages destroyed this fight",
      asks: (least) => `if ${least === 1 ? "a carriage has" : `${numberWord(least)} carriages have`} been destroyed this fight`,
      mean: 1,
      found: 0.5,
      grows: SCALE_COUNTS.lost,
    },
    // Kept by the card, so it is still so once the card is back on the train.
    lostSelf: {
      reads: (ctx, d) => (d.at.face === "bolted" ? 0 : (ctx.s.fight.lostBy[String(d.at.card)] ?? 0)),
      each: "time it has been destroyed this fight",
      many: "times it has been destroyed this fight",
      asks: (least) => `if it has been destroyed${least === 1 ? "" : ` ${times(least)}`} this fight`,
      mean: 0.5,
      grows: SCALE_COUNTS.lost,
    },
    lostLately: {
      reads: (ctx) => ctx.s.fight.lately,
      each: "carriage destroyed since your last turn",
      many: "carriages destroyed since your last turn",
      asks: (least) => `if ${least === 1 ? "a carriage was" : `${numberWord(least)} carriages were`} destroyed since your last turn`,
      mean: 0.4,
      grows: SCALE_COUNTS.lost,
    },
    burnedFight: {
      reads: (ctx) => countOf(ctx.s.fight, "burned"),
      each: "Cinder burned this fight",
      many: "Cinders burned this fight",
      asks: (least) => `if ${least === 1 ? "a Cinder has" : `${numberWord(least)} Cinders have`} burned this fight`,
      mean: 2,
      grows: SCALE_COUNTS.cinders,
    },
    // What a cow counts for can be more than one, and it can count on every carriage. How many climb aboard is by the head
    // and by where each stands, whatever they count for.
    cows: {
      reads: (ctx) => heads(ctx) * holding(ctx, "cowsCount", 1),
      each: "cow aboard your train",
      many: "cows aboard your train",
      asks: (least) => `if ${least === 1 ? "a cow is" : `${numberWord(least)} cows are`} aboard your train`,
      mean: HERD,
      grows: SCALE_COUNTS.cows,
    },
    cowCars: {
      reads: (ctx) => coupledFlatcars(ctx).filter((f) => cowsAboard(ctx, ctx.s.cars[at(f)]!) > 0).length,
      each: "carriage with a cow aboard",
      many: "carriages with a cow aboard",
      asks: (least) => `if ${least === 1 ? "a carriage has" : `${numberWord(least)} carriages have`} a cow aboard`,
      mean: 1.5,
      grows: SCALE_COUNTS.cows,
    },
    cowsThere: {
      reads: (ctx, d) => (d.there === undefined ? 0 : (ctx.s.cows[String(d.there)] ?? 0)),
      each: "cow aboard it",
      many: "cows aboard it",
      asks: (least) => `if ${least === 1 ? "a cow is" : `${numberWord(least)} cows are`} aboard it`,
      mean: 1,
      grows: SCALE_COUNTS.cows,
    },
    // What they add to this carriage's numbers, so a herd that counts everywhere, or twice, counts so here too.
    ownCows: {
      // Asked for as it is read: this file may be loaded before acts.ts is (table.ts).
      reads: (ctx, d) => cowsOf(ctx, d),
      each: "cow aboard this carriage",
      many: "cows aboard this carriage",
      asks: (least) => `if ${least === 1 ? "a cow is" : `${numberWord(least)} cows are`} aboard this carriage`,
      mean: 0.7,
      grows: SCALE_COUNTS.cows,
    },
  },
  hears: {
    // 2026-12-13, LN217: the owner's Dead Man's Switch, "When this carriage is destroyed, activate every other carriage."
    // His word is the game's for a carriage a hit takes off the train (2026-12-22: it was "knocked loose" everywhere else).
    lost: { says: (which) => `${aCarriage(which.who)} ${which.by === "fire" ? "burns up" : "is destroyed"}`, opens: (which) => (which.by === "fire" ? `when ${aCarriage(which.who)} burns up` : which.who === "self" ? `when ${aCarriage("self")} is destroyed` : null), often: 0.15, grows: SCALE_COUNTS.lost },
    burned: { says: () => "a Cinder burns", often: MEANS.cinders, grows: SCALE_COUNTS.cinders },
    spent: { says: (which) => (which.atLeast === undefined ? "you spend Heat" : `you spend ${which.atLeast} Heat or more at once`), often: 0.6, grows: SCALE_COUNTS.spent },
    cowAboard: { says: (which) => `a cow climbs aboard ${aCarriage(which.who)}`, often: 0.7, grows: SCALE_COUNTS.cows },
  },
  holds: {
    firstHeat: { stack: "add", says: (a) => alone(`each time your train activates, the first carriage that generates Heat generates ${a.n} more`), worth: (a) => a.n * PRICE.heat },
    boilerEvery: { stack: "most", says: (a, w) => alone(`Runaway Boiler burns you 1 for every ${a.n} Heat, not every ${w.t.boilerEvery}`), worth: () => 1.5 },
    fewerCinders: { stack: "add", says: (a) => alone(`a Highball drops ${a.n} fewer ${a.n === 1 ? "Cinder" : "Cinders"}`), worth: (a) => a.n },
    softCinders: { stack: "least", says: (a, w) => alone(a.n === 0 ? "a Cinder you hold at the end of your turn doesn't burn you" : `a Cinder you hold at the end of your turn burns you for ${a.n}, not ${w.ash.burn}`), worth: () => 0.5 },
    moreHeat: { stack: "times", says: (a) => clause(`your carriages generate ${asMuch(a.n)} Heat`), worth: (a) => (a.n - 1) * MEANS.heat * PRICE.heat },
    burnLate: { stack: "add", says: (a) => alone(`alight carriages burn up ${a.n === 1 ? "a turn" : `${numberWord(a.n)} turns`} later`), worth: (a) => a.n },
    fireproof: { stack: "any", says: (a, w) => alone(`${carriagesOf(a.who, w)} never burns up`, "when it would, its fire goes out"), worth: () => 2 },
    spareFires: {
      stack: "add",
      says: (a) => alone(`${a.n === 1 ? "once" : times(a.n)} a fight, when a carriage would burn up, its fire goes out instead`),
      worth: (a) => a.n / 2,
    },
    sharedHerd: {
      stack: "any",
      says: (a) => alone(`${a.till === undefined ? "" : a.till === "turnEnd" ? "this turn, " : `${LASTS[a.till]}, `}every cow counts for every carriage`),
      worth: () => HERD * COW,
    },
    // 24 December 2026: the words of the order for Cowpower. A cow is a Heat or a card of one or two carriages, each time they activate.
    cowsGive: {
      stack: "any",
      says: (a) => alone(`${a.till === "turnEnd" ? "this turn, " : ""}${a.who === "ahead" ? "cows on the carriage ahead add" : a.till === undefined ? "every cow aboard adds" : "cows add"} to Heat and cards too`),
      worth: (a) => (a.who === "ahead" ? 1 : 1.5) * HERD * ((PRICE.heat + PRICE.draw) / 2),
    },
    // A cow counts in every hit of its carriage and in every card that counts cows, so twice in a turn or so.
    cowsCount: { stack: "times", says: (a) => alone(`every cow counts as ${numberWord(a.n)}`), worth: (a) => (a.n - 1) * 2 * HERD * COW },
  },
};
