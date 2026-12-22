// What a train carries and what becomes of it: Heat made and spent, Cinders burned and thrown, cows, fires, and the
// carriages that are destroyed.
//
// - Heat a carriage makes is that carriage's this pass (Bellows reads it). What it makes as it hears something is its own
//   too. A card's is nobody's, and so is a doubling's, which is Heat you have and not Heat made: `heatRun` and `heatTurn`
//   count neither, nor Heat that comes `back`.
// - A Cinder burned is heard, once for each, before what the card that burns it does for it.

import type { ActOf, TrainCtx } from "../../types.ts";
import { SCALE_COUNTS, at } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { aboutOf, amount, doAll, fromOf } from "../acts.ts";
import { counted, inner, without } from "../face.ts";
import { happens } from "../hear.ts";
import { holding } from "../holds.ts";
import type { Family, Part, Place, Saying } from "../rows.ts";
import { actToBuild, hearsToBuild, holdToBuild, tallyToBuild } from "../rows.ts";
import type { Chain } from "../run.ts";
import { climb, leave, light, newChain } from "../run.ts";
import { SIDE, aCarriage, alone, asMuch, carriagesOf, cinders, clause, cows, isCarName, madeBy, makes, numberWord, reach } from "../say.ts";
import { carriages, flatcarOf } from "../who.ts";
import { ALIGHT, COW, HAS_HEAT, MEANS, PRICE } from "../worth.ts";
import { howMany } from "./pass.ts";

const above0 = (r: Readonly<Record<string, number>>): number[] => Object.values(r).filter((n) => n > 0);
const cinderCount = (ctx: TrainCtx): number => ctx.port.hand().filter((c) => c.cinder).length;

// ---- Heat ----------------------------------------------------------------------------------------------------------

/** The act `heat`. */
function makeHeat(ctx: TrainCtx, a: ActOf<"heat">, d: Doing): void {
  const { s, port } = ctx;
  let n = amount(ctx, d, a);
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

function heatSays(a: ActOf<"heat">, w: Saying): Part {
  if (a.back === true) return counted(a, w, (n) => `${n} Heat comes back`);
  if (a.per === "heatRun") return alone(a.plus === undefined ? `${makes(w)} ${asMuch(a.n)} Heat as ${madeBy(w)}` : `${makes(w)} ${a.plus} Heat, and ${asMuch(a.n)} as ${madeBy(w)}`);
  return counted(a, w, (n) => `${makes(w)} ${n} Heat`);
}

/** The carriage ahead by its number, or nothing of it with none there. */
function heatThere(a: ActOf<"heat">, _w: Saying, p: Place): Part | null {
  if (a.per !== "aheadHeat") return null;
  const f = reach("ahead", p);
  return f === null ? clause(`generate ${a.plus ?? 0} Heat`) : alone(`generate ${a.plus ?? 0} Heat, and ${a.n} more if carriage ${f} made Heat this pass`);
}

/** The act `multiply`. */
function multiply(ctx: TrainCtx, a: ActOf<"multiply">, d: Doing): void {
  if (a.what === "block") {
    const more = ctx.port.block() * (a.by - 1);
    if (more > 0) ctx.port.gainBlock(more);
    return;
  }
  const more = ctx.s.heat * (a.by - 1);
  if (more > 0) ctx.port.emit("heat", more, aboutOf(d));
  ctx.s.heat += more;
}

// ---- spending ------------------------------------------------------------------------------------------------------

const PURSE = {
  heat: { has: (ctx: TrainCtx) => ctx.s.heat, all: "spend all your Heat", half: "spend half your Heat", pay: (n: number) => `spend ${n} Heat` },
  block: { has: (ctx: TrainCtx) => ctx.port.block(), all: "lose all your Block", half: "lose half your Block", pay: (n: number) => `lose ${n} Block` },
  energy: { has: (ctx: TrainCtx) => ctx.port.energy(), all: "spend all your energy", half: "spend half your energy", pay: (n: number) => `spend ${n} energy` },
  scrip: { has: (ctx: TrainCtx) => ctx.port.money(), all: "pay all your scrip", half: "pay half your scrip", pay: (n: number) => `pay ${n} scrip` },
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
  // What takes it says it: "Deal 5 damage, and 4 more for each Heat you spend, up to 5."
  if (a.upTo === true) return a.then === undefined ? alone() : alone(`${purse.pay(a.n).replace(/ (\d+)/, " up to $1")} to ${inner(a.then, w)}${other}`);
  if (a.then === undefined && a.else === undefined) return alone(purse.pay(a.n));
  // 2026-12-13, LN216: the owner's Steam Hammer, "Spend 2 Heat to deal 12 damage."
  return alone(`${purse.pay(a.n)} to ${inner(a.then ?? [], w)}${other}`);
}

/** How much a typical `spend` finds, and how often a fixed one does. */
function spendWorth(a: ActOf<"spend">, v: Parameters<Family<"spend", never, never, never>["acts"]["spend"]["worth"]>[1]): number {
  const what = a.what ?? "heat";
  const mean = what === "heat" ? MEANS.heat : what === "block" ? MEANS.block : what === "energy" ? 1 : 60;
  const price = what === "block" ? PRICE.block : what === "energy" ? PRICE.energy : what === "scrip" ? PRICE.money : 0;
  const share = what === "heat" ? HAS_HEAT : 1;
  if (typeof a.n === "number" && a.upTo !== true) return v.either(what === "heat" ? HAS_HEAT : Math.min(1, mean / Math.max(1, a.n)), a.then ?? [], a.else) - price * a.n;
  const n = a.n === "all" ? mean : a.n === "half" ? Math.floor(mean / 2) : Math.min(a.n, mean);
  v.took = share * n;
  return v.acts(a.then ?? []) - price * n;
}

// ---- Cinders ---------------------------------------------------------------------------------------------------------

/** One Cinder in the hand burns away, whatever burned it, and is heard. */
export function burnCinder(ctx: TrainCtx, cinder: number, chain: Chain = newChain("hand")): void {
  ctx.port.burn(cinder);
  ctx.port.emit("burned", 1, { card: cinder });
  happens(ctx, "burned", { card: cinder }, chain);
}

/** The act `burn`. */
function burn(ctx: TrainCtx, a: ActOf<"burn">, d: Doing): void {
  const held = ctx.port.hand().filter((c) => c.cinder);
  if (held.length === 0) {
    d.took = 0;
    doAll(ctx, a.else ?? [], d);
    return;
  }
  const all = a.n === "all" ? held : held.slice(0, 1);
  for (const c of all) {
    if (ctx.port.over()) return;
    burnCinder(ctx, c.uid, d.chain);
    doAll(ctx, a.each, d);
  }
  d.took = all.length;
}

function burnSays(a: ActOf<"burn">, w: Saying): Part {
  const other = a.else === undefined ? "" : `; without one, ${without(a.each, a.else, w)}`;
  if (a.n === 1) return alone(`burn a Cinder in your hand to ${inner(a.each, w)}${other}`);
  return alone("burn every Cinder in your hand", `${inner(a.each, w)} for each${other}`);
}

// ---- carriages, cows and fires -------------------------------------------------------------------------------------

/** The act `destroy`: the carriages named as the act begins, each wherever it stands when its turn comes. */
function destroy(ctx: TrainCtx, a: ActOf<"destroy">, d: Doing): void {
  let gone = 0;
  for (const uid of carriages(ctx, a.who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!)) {
    if (ctx.port.over()) return;
    const f = flatcarOf(ctx, uid);
    if (f !== null && leave(ctx, f, a.to ?? "discard", d.chain) !== null) gone += 1;
  }
  d.took = gone;
  if (gone > 0) doAll(ctx, a.then ?? [], d);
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

/** The act `cows`. Where a name reaches nobody they go to the cab; "each with a cow aboard" and "each that made Heat" put none there. */
function putCows(ctx: TrainCtx, a: ActOf<"cows">, d: Doing): void {
  const cars = a.who === "cab" ? [] : carriages(ctx, a.who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!);
  if (cars.length === 0) {
    if (a.who !== "cowed" && a.who !== "heaters") climb(ctx, null, amount(ctx, d, a), d.chain);
    return;
  }
  for (const uid of cars) {
    const f = flatcarOf(ctx, uid);
    if (f !== null) climb(ctx, f, amount(ctx, { ...d, there: uid }, a), d.chain);
  }
}

function cowsSay(a: ActOf<"cows">, w: Saying, prev: { readonly do: string } | null): Part {
  if (a.who === "self" && a.per === undefined) {
    const climbs = `${cows(a.n)} ${a.n === 1 ? "climbs" : "climb"} aboard this carriage`;
    return alone(prev === null ? climbs : `then ${climbs}`);
  }
  const where = a.who === "cab" ? "in the cab" : `aboard ${carriagesOf(a.who, w)}`;
  const p = counted(a, w, (n) => `put ${cows(n)} ${where}`);
  return p.alone ? p : alone(p.clause);
}

function cowsThere(a: ActOf<"cows">, _w: Saying, p: Place): Part | null {
  if (!isCarName(a.who) || a.per !== undefined) return null;
  const f = reach(a.who, p);
  return alone(f === null ? `put ${cows(a.n)} in the cab` : `put ${cows(a.n)} aboard carriage ${f}`);
}

function lightThere(a: ActOf<"light">, _w: Saying, p: Place): Part | null {
  if (a.who !== "sides" && a.who !== "ahead") return null;
  const lit = (a.who === "sides" ? (["ahead", "behind"] as const) : (["ahead"] as const)).flatMap((side) => reach(side, p) ?? []);
  if (lit.length === 0) return alone(`no carriage ${a.who === "sides" ? "either side of it" : SIDE.ahead} to set alight`);
  return clause(`set ${lit.length === 1 ? "carriage" : "carriages"} ${lit.join(" and ")} alight`);
}

export const LOAD: Family<
  "heat" | "multiply" | "boiler" | "spend" | "burn" | "throw" | "destroy" | "cows" | "light" | "gather" | "putOut",
  "heat" | "heatRun" | "heatCars" | "aheadHeat" | "cinders" | "otherHeatCars" | "heatTurn" | "spentTurn" | "lostFight" | "lostSelf" | "lostLately" | "burnedFight" | "cinderCars" | "cows" | "cowCars" | "cowsThere",
  "lost" | "burned" | "spent" | "cowAboard",
  "firstHeat" | "cinderHeat" | "boilerEvery" | "fewerCinders" | "softCinders" | "moreHeat" | "burnLate" | "fireproof" | "spareFires" | "sharedHerd" | "cowsCount"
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
        else ctx.s.turn.thrown += a.n;
      },
      says: (a) => clause(a.to === "hand" ? `put ${cinders(a.n)} in your hand` : `throw ${cinders(a.n)} onto your next draw`),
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
      says: (a, w) => clause(a.who === "all" ? "set your whole train alight" : `set ${carriagesOf(a.who, w)} alight`),
      there: lightThere,
      // A carriage that lights its neighbours finds them alight every other time.
      worth: (a) => ALIGHT * (typeof a.who === "object" ? ("first" in a.who ? a.who.first : a.who.last) : a.who === "sides" ? 1 : a.who === "ahead" || a.who === "behind" ? 0.5 : howMany(a.who)),
    },
    gather: actToBuild("gather"),
    putOut: actToBuild("putOut"),
  },
  tallies: {
    heat: { reads: (ctx) => ctx.s.heat, each: "Heat you have", many: "Heat you have", whole: "your Heat", asks: (least) => `if you have ${least} Heat or more`, mean: MEANS.heat, found: 0.2, grows: SCALE_COUNTS.heat },
    heatRun: {
      reads: (ctx) => above0(ctx.s.run.heatBy).reduce((a, b) => a + b, 0),
      each: { played: "Heat your train made in the last pass", coupled: "Heat your train has made this pass" },
      asks: (least) => `if your train has made ${least} Heat or more this pass`,
      mean: 3,
      grows: SCALE_COUNTS.heatMade,
    },
    heatCars: {
      reads: (ctx) => above0(ctx.s.run.heatBy).length,
      each: { played: "carriage that made Heat in the last pass", coupled: "carriage that has made Heat this pass" },
      asks: (least) => `if ${least === 1 ? "a carriage has" : `${numberWord(least)} carriages have`} made Heat this pass`,
      mean: 1,
      grows: SCALE_COUNTS.heatMade,
    },
    aheadHeat: {
      reads: (ctx, d) => {
        const [ahead] = carriages(ctx, "ahead", fromOf(d));
        return ahead !== undefined && (ctx.s.run.heatBy[String(ctx.s.cars[at(ahead)])] ?? 0) > 0 ? 1 : 0;
      },
      each: null,
      asks: () => "if the carriage ahead made Heat this pass",
      mean: 0.25,
      grows: SCALE_COUNTS.heatAhead,
    },
    cinders: {
      reads: cinderCount,
      each: "Cinder in your hand",
      many: "Cinders in your hand",
      asks: (least) => `if you hold ${least === 1 ? "a Cinder" : `${numberWord(least)} Cinders`}`,
      mean: MEANS.cinders,
      grows: SCALE_COUNTS.cinders,
    },
    otherHeatCars: tallyToBuild("otherHeatCars"),
    heatTurn: tallyToBuild("heatTurn"),
    spentTurn: tallyToBuild("spentTurn"),
    lostFight: tallyToBuild("lostFight"),
    lostSelf: tallyToBuild("lostSelf"),
    lostLately: tallyToBuild("lostLately"),
    burnedFight: tallyToBuild("burnedFight"),
    cinderCars: tallyToBuild("cinderCars"),
    cows: tallyToBuild("cows"),
    cowCars: tallyToBuild("cowCars"),
    cowsThere: tallyToBuild("cowsThere"),
  },
  hears: {
    // 2026-12-13, LN217: the owner's Dead Man's Switch, "When this carriage is destroyed, activate every other carriage."
    // His word is the game's for a carriage a hit takes off the train (2026-12-22: it was "knocked loose" everywhere else).
    lost: { says: (which) => `${aCarriage(which.who)} is destroyed`, opens: (which) => (which.who === "self" ? `when ${aCarriage("self")} is destroyed` : null), often: 0.15 },
    burned: { says: () => "a Cinder burns", often: MEANS.cinders, grows: SCALE_COUNTS.cinders },
    spent: hearsToBuild("spent"),
    cowAboard: hearsToBuild("cowAboard"),
  },
  holds: {
    firstHeat: { stack: "add", says: (a) => alone(`each pass, the first carriage that makes Heat makes ${a.n} more`), worth: (a) => a.n * PRICE.heat },
    cinderHeat: { stack: "add", says: (a) => alone(`each coupled Cinder makes ${a.n} Heat each pass`), worth: (a) => a.n * MEANS.cinders * PRICE.heat },
    boilerEvery: { stack: "most", says: (a, w) => alone(`Runaway Boiler costs you 1 damage for every ${a.n} Heat remaining, not every ${w.t.boilerEvery}`), worth: () => 0.5 },
    fewerCinders: { stack: "add", says: (a) => alone(`a Highball throws ${a.n} fewer ${a.n === 1 ? "Cinder" : "Cinders"}`), worth: (a) => a.n },
    softCinders: { stack: "least", says: (a, w) => alone(`a Cinder you hold at the end of your turn burns you for ${a.n}, not ${w.ash.burn}`), worth: () => 0.5 },
    moreHeat: { stack: "times", says: (a) => clause(`your carriages generate ${asMuch(a.n)} Heat`), worth: (a) => (a.n - 1) * MEANS.heat * PRICE.heat },
    burnLate: holdToBuild("burnLate", "add"),
    fireproof: holdToBuild("fireproof", "any"),
    spareFires: holdToBuild("spareFires", "add"),
    sharedHerd: holdToBuild("sharedHerd", "any"),
    cowsCount: holdToBuild("cowsCount", "times"),
  },
};
