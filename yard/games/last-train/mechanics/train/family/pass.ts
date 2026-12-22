// The pass and the train itself: a carriage set off again, two that change places, the Highball; what counts the
// carriages and how often each has activated; Drag, which stops the back ones; what makes a pass longer, and what holds
// of the train's length and its lever.
//
// `activate` and `swap` are activations. Each asks the chain's rule once for the whole act (run.ts `claim`), so "twice"
// is two. A card played, a carriage's own fire and an answer may set carriages off, and, under `chain: "loop"`, a carriage
// that was itself set off. A Coupling Rod sets off no Coupling Rod that a Coupling Rod set off.

import type { ActOf, Who } from "../../types.ts";
import { MAY_ACTIVATE, SCALE_COUNTS, at } from "../../types.ts";
import type { TrainCtx } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { fromOf, tally } from "../acts.ts";
import { forEach } from "../face.ts";
import type { Family, Part, Place, Saying } from "../rows.ts";
import { actToBuild, hearsToBuild, holdToBuild, tallyToBuild } from "../rows.ts";
import { FITTING, claim, fireCar } from "../run.ts";
import { SIDE, alone, carriagesOf, clause, isCarName, moreTimes, numberWord, often, reach } from "../say.ts";
import { dataOfCard } from "../side.ts";
import { highball } from "../whistle.ts";
import { carriages, coupledFlatcars, flatcarOf, swapPair } from "../who.ts";
import { ONE_MORE } from "../worth.ts";

/** Whether this side may set carriages off now: a card played, a fitting, an answer and a car's own fire may; a car that was itself set off only under `chain: "loop"`. */
const mayFire = (ctx: TrainCtx, d: Doing): boolean => d.at.face !== "coupled" || d.at.heard || !d.at.activated || ctx.t.chain === "loop";

/** The card these acts are done by, as a chain names it, and the one that began it. */
const byOf = (d: Doing): number => (d.at.face === "bolted" ? FITTING : d.at.card);
const rootOf = (d: Doing): number => (d.at.face === "coupled" ? d.at.root : byOf(d));

/** The act `activate`: the carriages named as the act begins, each wherever it stands when its turn comes. */
function activate(ctx: TrainCtx, act: ActOf<"activate">, d: Doing): void {
  setOff(ctx, d, carriages(ctx, act.who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!), act.times ?? 1);
}

/**
 * This side sets cars off, by their cards: the whole round `times` times, each car asked the chain's rule once, as its
 * first turn comes. Returns the cars it may set off.
 */
function setOff(ctx: TrainCtx, d: Doing, cars: readonly number[], times: number): number[] {
  if (!mayFire(ctx, d)) return [];
  const mine: number[] = [];
  for (const uid of cars) {
    if (rodOnRod(ctx, d, uid) || !claim(ctx, uid, byOf(d), rootOf(d), d.chain)) continue;
    mine.push(uid);
    fireBy(ctx, d, uid);
  }
  for (let i = 1; i < times; i++) for (const uid of mine) fireBy(ctx, d, uid);
  return mine;
}

/** The car fires once by this side's card, wherever it stands by now; nothing for one that has left. */
function fireBy(ctx: TrainCtx, d: Doing, card: number): void {
  const f = flatcarOf(ctx, card);
  if (f !== null) fireCar(ctx, f, { activated: true, by: byOf(d), root: rootOf(d), how: d.chain.how }, d.chain);
}

/** A car a Coupling Rod set off sets off no Coupling Rod. */
const rodOnRod = (ctx: TrainCtx, d: Doing, target: number): boolean => d.at.face === "coupled" && d.at.by !== null && isRod(ctx, d.at.by) && isRod(ctx, target);

/** Whether a card is a Coupling Rod: its acts at its tier swap cars and set them off. The locomotive, a fire and a fitting are none. */
function isRod(ctx: TrainCtx, card: number): boolean {
  if (card < 0) return false;
  const c = dataOfCard(ctx, card);
  return c !== null && [...c.data.played[c.tier], ...c.data.coupled[c.tier]].some((a) => a.do === "swap" && a.activate === true);
}

/** The act `swap`. */
function swap(ctx: TrainCtx, act: ActOf<"swap">, d: Doing): void {
  if (!mayFire(ctx, d)) return;
  const { s } = ctx;
  const [a, b] = swapPair(coupledFlatcars(ctx), act.which, fromOf(d).flatcar);
  if (a !== null && b !== null) swapCars(ctx, a, b);
  if (act.activate !== true) return;
  // The two cars swapped, each where it stands when its turn to fire comes, so a swap the first one's fire makes moves
  // neither out of its fire nor another car into it (the rod's own car among them).
  const both = setOff(ctx, d, [a, b].flatMap((f) => (f === null ? [] : [s.cars[at(f)]!])), 1);
  if (act.again !== true) return;
  const near = coupledFlatcars(ctx).find((f) => both.includes(s.cars[at(f)]!));
  if (near !== undefined) fireBy(ctx, d, s.cars[at(near)]!);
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

function activateSays(a: ActOf<"activate">, w: Saying, prev: { readonly do: string } | null): Part {
  // 2026-12-13, LN217: the owner's Double Shift, "Activate the preceding carriage again."
  if (w.face === "coupled" && a.who === "ahead") return clause(`activate the preceding carriage ${moreTimes(a.times)}`);
  // They have had their turn by the time the pass comes to this one.
  if (w.face === "coupled" && a.who === "allAhead") return clause(`activate every carriage ahead ${moreTimes(a.times)}`);
  if (a.who === "self") return clause(`this carriage activates ${moreTimes(a.times)}`);
  // After a wreck, what is left is the others.
  if (w.place === null && prev?.do === "destroy" && (a.who === "others" || a.who === "all")) return alone(`every other carriage activates${often(a.times)}`);
  // 2026-12-13, LN217: the owner's Dead Man's Switch, "activate every other carriage."
  return clause(`activate ${carriagesOf(a.who, w)}${often(a.times)}`);
}

function activateThere(a: ActOf<"activate">, _w: Saying, p: Place): Part | null {
  if (!isCarName(a.who)) return null;
  const f = reach(a.who, p);
  if (f === null) return alone(`no carriage ${SIDE[a.who]} to activate`);
  return clause(a.who === "ahead" ? `activate carriage ${f} ${moreTimes(a.times)}` : `activate carriage ${f}${often(a.times)}`);
}

function swapSays(a: ActOf<"swap">, w: Saying): Part {
  // 2026-12-13, LN217: the owner's Coupling Rod, "Swap two carriages. Activate both."
  const swapped = a.which === "ends" ? "swap your front and back carriages" : "swap two carriages";
  if (a.activate !== true) return alone(swapped);
  const last = a.again !== true ? "" : a.which === "ends" ? ", then the front one again" : ", then the one nearer the front again";
  return w.face === "coupled" ? alone(swapped, `activate both${last}`) : alone(`${swapped} and activate both${last}`);
}

function swapThere(a: ActOf<"swap">, _w: Saying, p: Place): Part | null {
  // A front-and-back swap says the same wherever its carriage stands.
  if (a.which === "ends") return null;
  const [x, y] = swapPair(p.coupled, a.which, p.flatcar);
  if (x !== null && y !== null) return a.activate === true ? alone(`swap carriages ${x} and ${y}`, `activate both${a.again === true ? `, then carriage ${Math.min(x, y)} again` : ""}`) : alone(`swap carriages ${x} and ${y}`);
  // One other carriage, or none: nothing swaps, and the one there is activates (a Coupling Rod sets off no Coupling Rod).
  if (x === null || a.activate !== true) return alone(`${x === null ? "no other carriage" : "only one other carriage"}, so nothing swaps${a.activate === true ? " or activates" : ""}`);
  return alone("only one other carriage, so nothing swaps", `activate carriage ${x}`);
}

/** How many carriages a word names in a typical fight, for a card's worth. */
export function howMany(who: Who): number {
  if (typeof who === "object") return Math.min(2.5, "first" in who ? who.first : who.last);
  return who === "all" || who === "others" || who === "allAhead" || who === "heaters" || who === "cowed" ? 2 : 1;
}

/** Whether an activation stands where its answer may make one (language.ts `MAY_ACTIVATE`). */
export const mayAnswer = (hears: string): boolean => (MAY_ACTIVATE as readonly string[]).includes(hears);

export const PASS: Family<
  "activate" | "swap" | "highball" | "sitOut" | "tune" | "copy" | "drag",
  "repeatsTurn" | "colours" | "ownRepeats" | "frontRepeats" | "itsFires" | "cars" | "full" | "atBack",
  "pass" | "repeat" | "turnStart" | "turnEnd",
  "twice" | "moreCars" | "highballCost" | "alightTimes" | "worksBoarded" | "morePasses" | "mirror" | "tuned" | "boxcars" | "noWideOpen" | "dragSlips"
> = {
  acts: {
    activate: { does: activate, says: activateSays, there: activateThere, worth: (a) => howMany(a.who) * ONE_MORE * (a.times ?? 1) },
    swap: { does: swap, says: swapSays, there: swapThere, worth: (a) => (a.activate === true ? ONE_MORE * (a.again === true ? 2 : 1) : 0) },
    highball: {
      // A card played has it: a pass starts no pass.
      does: (ctx, a, d) => {
        if (d.at.face !== "played") return;
        const n = a.per === undefined ? 1 : tally(ctx, d, a.per);
        for (let i = 0; i < n && !ctx.port.over(); i++) highball(ctx, a.clean === true);
      },
      // What a Highball does is the keyword's to say (wiki/terms.ts), once for every card that says it.
      // 2026-12-21, the owner: nothing does a keyword's job in spelled-out words.
      says: (a, w) => {
        const now = `highball now${a.per === undefined ? "" : `, once ${forEach({ n: 1, per: a.per }, w)}`}`;
        return a.clean === true ? alone(now, "it throws no Cinders") : alone(now);
      },
      worth: (a, v) => (2 * ONE_MORE + (a.clean === true ? 1 : 0)) * (a.per === undefined ? 1 : v.count({ n: 1, per: a.per })),
    },
    sitOut: actToBuild("sitOut"),
    tune: actToBuild("tune"),
    copy: actToBuild("copy"),
    drag: actToBuild("drag"),
  },
  tallies: {
    repeatsTurn: {
      reads: (ctx) => ctx.s.turn.count.repeat ?? 0,
      each: "repeat this turn",
      many: "repeats this turn",
      asks: (least) => (least === 1 ? "if a carriage has repeated this turn" : `if carriages have repeated ${numberWord(least)} times this turn`),
      mean: 1,
      found: 0.5,
      grows: SCALE_COUNTS.repeats,
    },
    colours: {
      reads: (ctx) => new Set(coupledFlatcars(ctx).flatMap((f) => dataOfCard(ctx, ctx.s.cars[at(f)]!)?.data.paint ?? [])).size,
      each: "colour your carriages show",
      many: "colours your carriages show",
      asks: (least) => `if your carriages show ${numberWord(least)} or more colours`,
      mean: 2.5,
      found: 0.6,
    },
    ownRepeats: tallyToBuild("ownRepeats"),
    frontRepeats: tallyToBuild("frontRepeats"),
    itsFires: tallyToBuild("itsFires"),
    cars: tallyToBuild("cars"),
    full: tallyToBuild("full"),
    atBack: tallyToBuild("atBack"),
  },
  hears: {
    pass: { says: () => "a pass starts", opens: (which) => (which.first === undefined ? "as each pass starts" : null), often: 1.2 },
    repeat: hearsToBuild("repeat"),
    turnStart: hearsToBuild("turnStart"),
    turnEnd: hearsToBuild("turnEnd"),
  },
  holds: {
    twice: {
      stack: "any",
      says: (a, w) => clause(`${carriagesOf(a.who, w)} activates twice each pass${a.who === "rear" ? ", if it isn't the front one too" : ""}`),
      worth: (a) => howMany(a.who) * ONE_MORE,
    },
    moreCars: {
      stack: "add",
      says: (a) => {
        const how = `${numberWord(Math.abs(a.n))} ${a.n > 0 ? "more " : ""}${Math.abs(a.n) === 1 ? "carriage" : "carriages"}`;
        return alone(a.n > 0 ? `${how} for your train` : `your train has ${how} fewer`);
      },
      worth: (a) => a.n * 2,
    },
    highballCost: {
      stack: "least",
      says: (a, w) => alone(`a Highball costs ${a.n} energy, and Wide open ${a.n + w.t.wideOpen}`),
      worth: () => 2,
    },
    alightTimes: holdToBuild("alightTimes", "most"),
    worksBoarded: holdToBuild("worksBoarded", "any"),
    morePasses: holdToBuild("morePasses", "add"),
    mirror: holdToBuild("mirror", "add"),
    tuned: holdToBuild("tuned", "any"),
    boxcars: holdToBuild("boxcars", "add"),
    noWideOpen: holdToBuild("noWideOpen", "any"),
    dragSlips: holdToBuild("dragSlips", "add"),
  },
};
