// The pass and the train itself: a carriage set off again, two that change places, the Highball; what counts the
// carriages and how often each has activated; Drag, which stops the back ones; what makes a pass longer, and what holds
// of the train's length and its lever.
//
// `activate` and `swap` are activations. Each asks the chain's rule once for the whole act (run.ts `claim`), so "twice"
// is two. A card played, a carriage's own fire and an answer may set carriages off, and, under `chain: "loop"`, a carriage
// that was itself set off. A Coupling Rod sets off no Coupling Rod that a Coupling Rod set off.

import type { ActOf, HoldOf, Which, Who } from "../../types.ts";
import { MAY_ACTIVATE, SCALE_COUNTS, at } from "../../types.ts";
import type { TrainCtx } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { fromOf, roundsOf } from "../acts.ts";
import { forEach } from "../face.ts";
import { layDrag } from "../foe-words/first.ts";
import type { Family, Part, Place, Saying } from "../rows.ts";
import { FITTING, claim, fireCar, missNext } from "../run.ts";
import { SIDE, aCarriage, alone, carriagesOf, clause, isCarName, moreTimes, numberWord, often, reach, times, ordinal } from "../say.ts";
import { dataOfCard, isBoxcar, sideOf } from "../side.ts";
import { bringsUp } from "../foe-words/beside.ts";
import { highball } from "../whistle.ts";
import { carAt, carriages, coupledFlatcars, flatcarOf, loadedCars, swapPair } from "../who.ts";
import { ONE_MORE, PRICE } from "../worth.ts";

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
export function setOff(ctx: TrainCtx, d: Doing, cars: readonly number[], times: number): number[] {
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

/** Whether a card is a Coupling Rod: its Play side, or what its carriage does now, swaps cars and sets them off (a Copycow behind one is one too). The locomotive, a fire and a fitting are none. */
function isRod(ctx: TrainCtx, card: number): boolean {
  if (card < 0) return false;
  const c = dataOfCard(ctx, card);
  return c !== null && [...c.data.played[c.tier], ...(sideOf(ctx, card) ?? [])].some((a) => a.do === "swap" && a.activate === true);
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

/** Two cars change flatcars, told as `swap` (`about` flatcar a, n flatcar b). */
function swapCars(ctx: TrainCtx, a: number, b: number): void {
  changePlaces(ctx, a, b);
  ctx.port.emit("swap", b, { flatcar: a });
}

/** What is on two flatcars changes places, a car with nothing too; a boarder and a Hold ride with their car. */
export function changePlaces(ctx: TrainCtx, a: number, b: number): void {
  const s = ctx.s;
  for (const rec of [s.cars, s.boarders, s.holds]) {
    const x = rec[at(a)];
    const y = rec[at(b)];
    if (y === undefined) delete rec[at(a)];
    else rec[at(a)] = y;
    if (x === undefined) delete rec[at(b)];
    else rec[at(b)] = x;
  }
}

/** The cards on the carriages a word names now. */
const cardsOn = (ctx: TrainCtx, who: Who, d: Doing): number[] => carriages(ctx, who, fromOf(d)).map((f) => ctx.s.cars[at(f)]!);

/**
 * The act `sitOut`: a carriage misses its own turn in the pass under way, or nothing once that turn has come. Between
 * passes it misses the next one's, and so does the carriage that says it of itself, whenever in a pass it does, but in
 * a pass whose own turn it misses: it has sat out for that already. Regression (a careful reader's run, 25 December
 * 2026): a Buffalo Gun with Double Shift behind it was set off in the very pass it sat out, and never had a turn again.
 */
function sitOut(ctx: TrainCtx, act: ActOf<"sitOut">, d: Doing): void {
  const { had, missed, rest } = d.chain.pass;
  for (const uid of cardsOn(ctx, act.who, d)) {
    if (rest !== null && d.at.face === "coupled" && uid === d.at.card) {
      if (!missed.has(uid) && !ctx.s.resting.includes(uid)) rest.add(uid);
    } else if (!had.has(uid)) missNext(ctx, uid);
  }
}

/** The act `tune`: told of each card that was not upgraded already. The one it heard may be off the train by now. A dead carriage does nothing better. */
function tune(ctx: TrainCtx, act: ActOf<"tune">, d: Doing): void {
  const { tuned } = ctx.s.fight;
  const heard = d.about?.card ?? null;
  for (const uid of act.who === "heard" && heard !== null ? [heard] : cardsOn(ctx, act.who, d)) {
    if (dataOfCard(ctx, uid)?.tier !== 0) continue;
    if (!tuned.includes(uid)) tuned.push(uid);
    ctx.port.better(uid);
    const flatcar = flatcarOf(ctx, uid) ?? d.about?.flatcar ?? null;
    ctx.port.emit("tuned", 0, { card: uid, ...(flatcar === null ? {} : { flatcar }) });
  }
}

/** The act `drag`: what is laid on may slip (`layDrag`); what comes off is told, and never more than there is. */
function drag(ctx: TrainCtx, { n }: ActOf<"drag">): void {
  if (n !== "none" && n > 0) return layDrag(ctx, n);
  const off = n === "none" ? ctx.s.drag : Math.min(ctx.s.drag, -n);
  if (off <= 0) return;
  ctx.s.drag -= off;
  ctx.port.emit("eased", off);
}

function activateSays(a: ActOf<"activate">, w: Saying, prev: { readonly do: string } | null): Part {
  // 2026-12-13, LN217: the owner's Double Shift, "Activate the preceding carriage again."
  if (w.face === "coupled" && a.who === "ahead") return clause(`activate the preceding carriage ${moreTimes(a.times)}`);
  // They have had their turn by the time the pass comes to this one.
  if (w.face === "coupled" && a.who === "allAhead") return alone(`every carriage ahead of it activates ${moreTimes(a.times)}`);
  if (a.who === "self") return clause(`this carriage activates ${moreTimes(a.times)}`);
  // After a wreck, what is left is the others.
  if (w.place === null && prev?.do === "destroy" && (a.who === "others" || a.who === "all")) return alone(`every other carriage activates${often(a.times)}`);
  // A card played has the carriages do it, each its own: "Your front carriage activates.", "Every carriage with a cow
  // aboard activates twice." The owner's Double Shift, played, activates the one at the back.
  if (w.face === "played" && a.who !== "rear") return alone(`${carriagesOf(a.who, w)} ${does(a.who, "activates", "activate")}${often(a.times)}`);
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
  const last = a.again !== true ? "" : a.which === "ends" ? ", then the front one again" : ", then the one ahead again";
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

/** Whether a word names more than one carriage at once ("your two back carriages"), so its verb is a plural's. */
export const severalOf = (who: Who): boolean => (typeof who === "object" ? ("first" in who ? who.first : who.last) > 1 : who === "sides");
/** A verb of the carriages named: "activates", or "activate" for several. */
const does = (who: Who, one: string, several: string): string => (severalOf(who) ? several : one);

/** The carriages named, with what they do; on the train, the one named by its place is named by its number, or said not to be there. */
function namedDo(who: Who, w: Saying, what: string, there: string): Part {
  if (w.place === null || !isCarName(who)) return alone(`${carriagesOf(who, w)} ${what}`);
  const f = reach(who, w.place);
  return alone(f === null ? `no carriage ${SIDE[who]} ${there}` : `carriage ${f} ${what}`);
}

function sitOutSays(a: ActOf<"sitOut">, w: Saying, prev: { readonly do: string } | null): Part {
  const sits = does(a.who, "sits", "sit");
  // A carriage says it of itself after what it did: "Deal 18 damage. It sits out the next pass."
  if (a.who === "self") return alone(`${prev === null ? "this carriage" : "it"} activates every other time`);
  return a.who === "behind" && w.place === null ? alone("the carriage behind sits out") : namedDo(a.who, w, `${sits} out`, "to sit out");
}

/** The card of the carriages named: "your front carriage's card", "your two front carriages' cards". */
const cardOf = (who: Who, w: Saying): string => (severalOf(who) ? `${carriagesOf(who, w)}' cards` : `${carriagesOf(who, w)}'s card`);

/** Whether the carriage these acts are done by is the back one: as it stands, or where it stood as it was destroyed. */
function atBack(ctx: TrainCtx, d: Doing): boolean {
  if (d.at.face !== "coupled") return false;
  const f = flatcarOf(ctx, d.at.card) ?? d.at.flatcar;
  return coupledFlatcars(ctx).every((x) => x <= f);
}

/** The times a card's carriage has activated this turn, and of those the repeats: every one past the first. */
const firesOf = (ctx: TrainCtx, card: number): number => ctx.s.turn.acted[String(card)] ?? 0;
const repeatsOf = (ctx: TrainCtx, card: number): number => Math.max(0, firesOf(ctx, card) - 1);

/** The word for how many passes, carriages or times a rule gives: "one more pass", "two more passes". */
const more = (n: number, one: string, many: string): string => `${numberWord(n)} more ${n === 1 ? one : many}`;

function tunedSays(a: HoldOf<"tuned">, w: Saying): Part {
  return namedDo(a.who, w, `${does(a.who, "works", "work")} as if upgraded`, "to work as if upgraded");
}

/** What a Copycow does, where it stands: the carriage by its number (view.ts says what that one does after it). */
function mirrorSays(a: HoldOf<"mirror">, w: Saying): Part {
  const f = w.place === null ? null : reach("ahead", w.place);
  if (w.place !== null && f === null) return alone("no carriage ahead of it, so it does nothing");
  return alone(`does what ${f === null ? "the carriage ahead of it" : `carriage ${f}`} does${a.n === 1 ? "" : `, ${times(a.n)}`}`);
}

/** How many carriages a word names in a typical fight, for a card's worth. */
export function howMany(who: Who): number {
  if (typeof who === "object") return Math.min(2.5, "first" in who ? who.first : who.last);
  return who === "all" || who === "others" || who === "allAhead" || who === "heaters" || who === "cowed" || who === "sides" ? 2 : 1;
}

/** How a listener of a turn's start or end opens: every turn's, or the fight's first, its second, every third of it. A turn has one of each, so `every` and `nth` count a fight's (`inFight`). */
const opensTurn = (which: Which, side: "start" | "end"): string | null => {
  const turn = (nth: string): string => (side === "start" ? `as your ${nth}turn starts` : `at the end of your ${nth}turn`);
  if (which.every !== undefined) return side === "start" ? `every ${ordinal(which.every)} turn` : `at the end of every ${ordinal(which.every)} turn`;
  if (which.nth !== undefined) return turn(`${which.nth.map(ordinal).join(" and ")} `);
  return which.inFight !== true || which.first === undefined ? turn("") : which.first === 1 ? turn("first ") : null;
};

/** Whether an activation stands where its answer may make one (language.ts `MAY_ACTIVATE`). */
export const mayAnswer = (hears: string): boolean => (MAY_ACTIVATE as readonly string[]).includes(hears);

export const PASS: Family<
  "activate" | "swap" | "highball" | "sitOut" | "tune" | "copy" | "drag",
  "repeatsTurn" | "repeatsSince" | "colours" | "ownRepeats" | "frontRepeats" | "itsFires" | "worked" | "firstStands" | "cars" | "full" | "atBack" | "empty",
  "pass" | "repeat" | "turnStart" | "turnEnd",
  "twice" | "moreCars" | "highballCost" | "alightTimes" | "worksBoarded" | "startPasses" | "morePasses" | "mirror" | "deadMirror" | "tuned" | "boxcars" | "noWideOpen" | "dragSlips"
> = {
  acts: {
    activate: { does: activate, says: activateSays, there: activateThere, worth: (a) => howMany(a.who) * ONE_MORE * (a.times ?? 1) },
    swap: { does: swap, says: swapSays, there: swapThere, worth: (a) => (a.activate === true ? ONE_MORE * (a.again === true ? 2 : 1) : 0) },
    highball: {
      // A card played has it: a pass starts no pass. A carriage that does its Play line (acts.ts `doesPlayLine`) makes one
      // only while she still plays cards: it can come in the middle of a pass, as her turn ends, or in the foes' turn.
      does: (ctx, a, d) => {
        if (d.at.face !== "played" || d.chain.how !== "hand" || ctx.s.turn.ending !== null) return;
        const n = a.per === undefined ? 1 : roundsOf(ctx, d, a.per);
        for (let i = 0; i < n && !ctx.port.over(); i++) {
          bringsUp(ctx);
          highball(ctx, a.clean === true);
        }
      },
      // What a Highball does is the keyword's to say (wiki/terms.ts), once for every card that says it.
      // 2026-12-21, the owner: nothing does a keyword's job in spelled-out words.
      says: (a, w) => {
        const now = `highball now${a.per === undefined ? "" : `, once ${forEach({ n: 1, per: a.per }, w)}`}`;
        return a.clean === true ? alone(now, "it drops no Cinders") : alone(now);
      },
      worth: (a, v) => (2 * ONE_MORE + (a.clean === true ? 1 : 0)) * (a.per === undefined ? 1 : v.count({ n: 1, per: a.per })),
    },
    // A carriage that sits out half its passes says it for a hit about twice a carriage's: what it loses is its own.
    sitOut: { does: sitOut, says: sitOutSays, worth: (a) => (a.who === "self" ? -3 * ONE_MORE : -howMany(a.who) * ONE_MORE) },
    // An upgrade does about half as much again, on each of the two activations or so a carriage has left.
    tune: {
      does: tune,
      // The card it heard about says so as it comes back (hand.ts `return`).
      says: (a, w) => {
        if (a.who === "heard") return alone();
        const f = w.place !== null && isCarName(a.who) ? reach(a.who, w.place) : null;
        if (w.place !== null && isCarName(a.who) && f === null) return alone(`no carriage ${SIDE[a.who]} to upgrade`);
        return clause(`upgrade ${f === null ? carriagesOf(a.who, w) : `carriage ${f}`} for this fight`);
      },
      worth: (a) => (a.who === "heard" ? ONE_MORE : howMany(a.who) * ONE_MORE),
    },
    copy: {
      does: (ctx, a, d) => cardsOn(ctx, a.who, d).forEach((uid) => ctx.port.copies(uid, a.n)),
      says: (a, w) => alone(`put ${a.n === 1 ? "a copy" : `${a.n} copies`} of ${cardOf(a.who, w)} in your hand`, a.n === 1 ? "it lasts only this fight" : "they last only this fight"),
      worth: (a) => howMany(a.who) * a.n * PRICE.draw,
    },
    // Half the fights lay some, and each off is one activation more.
    drag: {
      does: drag,
      says: ({ n }) => clause(n === "none" ? "clear your Drag" : n < 0 ? `clear ${-n} Drag` : `add ${n} Drag to your train`),
      worth: ({ n }) => ((n === "none" ? 2 : -n) * ONE_MORE) / 2,
    },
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
    repeatsSince: {
      reads: (ctx, d) => (d.at.face === "bolted" ? 0 : (ctx.s.turn.since[String(d.at.card)]?.n ?? 0)),
      // Those since it last activated: "this turn since it last activated" was two limits in a row, and read twice.
      each: "new repeat this turn",
      many: "new repeats this turn",
      asks: (least) => (least === 1 ? "if a carriage has repeated since it last activated this turn" : `if carriages have repeated ${numberWord(least)} times since it last activated this turn`),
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
    ownRepeats: {
      reads: (ctx, d) => (d.at.face === "coupled" ? repeatsOf(ctx, d.at.card) : 0),
      each: "time it has repeated this turn",
      asks: (least) => `if it has repeated${least === 1 ? "" : ` ${numberWord(least)} times`} this turn`,
      mean: 0.7,
      found: 0.5,
      grows: SCALE_COUNTS.repeats,
    },
    frontRepeats: {
      reads: (ctx) => {
        const front = carAt(ctx, "front", null);
        return front === null ? 0 : repeatsOf(ctx, ctx.s.cars[at(front)]!);
      },
      each: "time your front carriage has repeated this turn",
      asks: (least) => `if your front carriage has repeated${least === 1 ? "" : ` ${numberWord(least)} times`} this turn`,
      mean: 0.7,
      found: 0.5,
      grows: SCALE_COUNTS.repeats,
    },
    itsFires: {
      reads: (ctx, d) => (d.about?.card === null || d.about?.card === undefined ? 0 : firesOf(ctx, d.about.card)),
      each: "time it has activated this turn",
      asks: (least) => `if it has activated ${numberWord(least)} times this turn`,
      mean: 2,
      grows: SCALE_COUNTS.repeats,
    },
    // Kept by the card, so one that was destroyed counts on when it is laid again.
    worked: {
      reads: (ctx, d) => (d.at.face === "bolted" ? 0 : (ctx.s.fight.worked[String(d.at.card)] ?? 0)),
      each: "time it has activated this fight",
      many: "times it has activated this fight",
      asks: (least) => `if it has activated${least === 1 ? "" : ` ${times(least)}`} this fight`,
      mean: 2.5,
    },
    firstStands: {
      reads: (ctx) => ctx.s.fight.firstOn?.length ?? 0,
      each: "card you coupled here in your first turn that still stands",
      many: "cards you coupled here in your first turn that still stand",
      asks: (least) => (least === 1 ? "if a card you coupled here in your first turn still stands" : `if ${numberWord(least)} cards you coupled here in your first turn still stand`),
      mean: 0.7,
    },
    cars: {
      reads: (ctx) => Object.keys(loadedCars(ctx)).length,
      each: "loaded carriage",
      asks: (least) => `if your train has ${numberWord(least)} or more loaded carriages`,
      mean: 3,
      found: 0.6,
      grows: SCALE_COUNTS.cars,
    },
    full: {
      reads: (ctx) => (Object.keys(loadedCars(ctx)).length + (ctx.s.shut?.length ?? 0) >= ctx.s.flatcars ? 1 : 0),
      each: null,
      asks: () => "if every carriage is loaded",
      mean: 0.4,
      grows: SCALE_COUNTS.cars,
    },
    empty: {
      reads: (ctx) => Math.max(0, ctx.s.flatcars - (ctx.s.shut?.length ?? 0) - Object.values(loadedCars(ctx)).filter((uid) => !isBoxcar(ctx, uid)).length),
      each: "empty carriage",
      asks: (least) => `if ${numberWord(least)} or more of your carriages are empty`,
      mean: 2,
    },
    atBack: {
      reads: (ctx, d) => (atBack(ctx, d) ? 1 : 0),
      each: null,
      asks: () => "if this is your back carriage",
      mean: 0.5,
    },
  },
  hears: {
    pass: { says: () => "your train activates", opens: (which) => (which.first === undefined ? "each time your train activates" : null), often: 1.2 },
    repeat: { says: (which) => `${aCarriage(which.who)} repeats`, often: 1 },
    // A turn starts and ends once, so what it opens with says which only for one of the fight's.
    turnStart: { says: () => "your turn starts", opens: (which) => opensTurn(which, "start"), often: 1 },
    turnEnd: { says: () => "your turn ends", opens: (which) => opensTurn(which, "end"), often: 1 },
  },
  holds: {
    twice: {
      stack: "any",
      says: (a, w) => clause(`${carriagesOf(a.who, w)} ${does(a.who, "activates", "activate")} twice${a.in === undefined ? "" : " in a Highball"}${a.who === "rear" ? ", if it isn't the front one too" : ""}`),
      // A Highball in one turn of two or three, and with it one is made that would not have been.
      worth: (a) => (howMany(a.who) * ONE_MORE) / (a.in === undefined ? 1 : 2),
    },
    moreCars: {
      stack: "add",
      // The limit goes with it (carriages.ts): a train of eight with one fewer comes to seven, however many riders she picks up.
      says: (a, w) => {
        const many = Math.abs(a.n) === 1 ? "carriage" : "carriages";
        const n = numberWord(Math.abs(a.n));
        return alone(`your train has ${a.n > 0 ? `${n} more ${many}` : `${n} ${many} fewer`} (at most ${w.t.cap + a.n})`);
      },
      // A place more pays only once the train is full.
      worth: (a) => a.n * 0.6,
    },
    highballCost: {
      stack: "least",
      says: (a) => alone(`a Highball costs ${a.n} energy`),
      worth: () => 2,
    },
    alightTimes: { stack: "most", says: (a) => alone(`alight carriages activate ${times(a.n)}, not twice`), worth: (a) => (a.n - 2) * ONE_MORE },
    // It pays where a foe climbs aboard, in about a fight of three.
    worksBoarded: { stack: "any", says: () => alone("carriages with a foe aboard activate all the same"), worth: () => ONE_MORE / 3 },
    startPasses: { stack: "most", says: (a) => alone(`each turn starts with ${numberWord(a.n)} passes`), worth: (a) => 3 * ONE_MORE * (a.n - 1) },
    morePasses: { stack: "add", says: (a) => alone(`your Highballs activate your train ${times(a.n + 1)}, not once`), worth: (a) => a.n * ONE_MORE },
    mirror: { stack: "add", says: mirrorSays, worth: (a) => a.n * ONE_MORE },
    // 24 December 2026: the words of the order for Dead Ringers. It is worth the dead carriages a deck that takes it has standing: one or two.
    deadMirror: { stack: "any", says: (a) => alone(`each dead carriage does what the carriage ahead of it does${a.better === true ? ", as if upgraded" : ""}`), worth: (a) => (a.better === true ? 2 : 1.5) * ONE_MORE },
    tuned: { stack: "any", says: tunedSays, worth: (a) => (howMany(a.who) * ONE_MORE) / 2 },
    boxcars: {
      stack: "add",
      says: (a) => (a.n === 1 ? alone("a boxcar rides behind your carriages in every fight", "it does nothing, and it takes a hit like any carriage") : alone(`${numberWord(a.n)} boxcars ride behind your carriages in every fight`, "they do nothing, and they take a hit like any carriage")),
      worth: (a) => a.n * 1.5,
    },
    noWideOpen: { stack: "any", says: () => alone("you can't go Wide open"), worth: () => -2 },
    dragSlips: { stack: "add", says: (a) => alone(a.n === 1 ? "the first Drag each fight does nothing" : `the first ${a.n} Drag each fight do nothing`), worth: (a) => a.n / 2 },
  },
};
