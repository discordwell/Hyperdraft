// Whether a card's acts, and a fitting's rules, are said in the language (language.ts). One table gives each act its fields
// and what each may hold, exhaustive over the contract's types, so a word added there does not compile until it stands
// here. What a shape cannot say is `misplaced`: an act where it could do nothing, or where it would never end.
//
// data.ts asks this of every card and every relic of the game as it loads.

import type { Act, ActKind, Hears, Standing, StandingName, Tally, WhoName } from "../types.ts";
import { FROM_A_PLACE, MAY_ACTIVATE, flatActs, hearsOf } from "../types.ts";

/** Whose acts they are: a card's Play side or Couple side, what it does by being in the deck, or a fitting's (a rider's, a debt's) rules. */
export type Said = "played" | "coupled" | "inDeck" | "bolted";
/** Where an act stands: whose it is, what the `on` it is under hears (null under none), whether it is an act of the side itself and not inside another, whether an act before it took something, whether it is done as a hit fells a foe, and whether it is said of a rider's carriage and of no card. */
type Where = { readonly face: Said; readonly under: readonly Hears[] | null; readonly top: boolean; readonly taken: boolean; readonly felled?: boolean; readonly place?: true };

/** What a field may hold: why what it holds is wrong, as the end of a sentence, or null. A list of acts gives its own whole sentence (`inside`). */
type Field = { readonly optional?: true; readonly inside?: true; readonly bad: (x: unknown, w: Where, act: string) => string | null };

export const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
export const whole = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const atLeast = (x: unknown, n: number): boolean => whole(x) && x >= n;

const must = (why: string, ok: (x: unknown) => boolean): Field => ({ bad: (x) => (ok(x) ? null : `is ${JSON.stringify(x)}, not ${why}`) });
const opt = (f: Field): Field => ({ ...f, optional: true });
const oneOf = (...words: readonly unknown[]): Field => must(`one of ${words.join(", ")}`, (x) => words.includes(x));

const NUM = must("a number of 0 or more", (x) => typeof x === "number" && Number.isFinite(x) && x >= 0);
const SIGNED = must("a whole number", (x) => typeof x === "number" && Number.isInteger(x));
const SOME = must("a whole number of 1 or more", (x) => atLeast(x, 1));
const EVERY = must("a whole number of 2 or more", (x) => atLeast(x, 2));
const YES = must("true", (x) => x === true);
const NTH = must("a list of whole numbers of 1 or more", (x) => Array.isArray(x) && x.length > 0 && x.every((n) => atLeast(n, 1)));
const TILL = oneOf("pass", "turnEnd", "nextTurn", "fight");
const FOES = oneOf("all", "aboard", "heard");
const ACTS: Field = { inside: true, bad: (x, w) => actsProblem(x, w) };

/** Where a count can be read: anywhere; by a carriage alone; under an `on`; after an act that takes something; by the act `cows`; as a fight is won, and there alone. */
type Reads = "any" | "place" | "heard" | "taken" | "cows" | "won";
const TALLIES: Readonly<Record<Tally, Reads>> = {
  heatRun: "any", heatCars: "any", otherHeatCars: "place", aheadHeat: "place", hitCars: "any", blockCars: "any",
  repeatsTurn: "any", repeatsSince: "place", cardsPlayed: "any", laid: "any", drawn: "any", drawnPast: "any", heatTurn: "any", spentTurn: "any",
  lostFight: "any", lostSelf: "any", lostLately: "any", burnedFight: "any", foeHits: "any",
  cinders: "any", hand: "any", cars: "any", full: "any", atBack: "place", empty: "any", wallCars: "any", colours: "any",
  cows: "any", cowCars: "any", ownCows: "place", cowsThere: "cows", named: "any", flagged: "any", goesForTrain: "any",
  heat: "any", block: "any", blockLeft: "any", energy: "any", health: "any", scrip: "any",
  worked: "place", firstStands: "won", ownRepeats: "place", frontRepeats: "any", itsFires: "heard",
  took: "taken", tookCost: "taken", heard: "heard", blow: "any",
};
const WHOS: Readonly<Record<WhoName, true>> = { ahead: true, behind: true, rear: true, front: true, self: true, heard: true, sides: true, all: true, others: true, allAhead: true, heaters: true, cowed: true };
const HEARS: Readonly<Record<Hears, true>> = {
  fight: true, won: true, turnStart: true, pass: true, turnEnd: true, repeat: true, dealt: true, hits: true, spent: true, drawn: true, drawnPast: true, cinderDrawn: true, played: true, stands: true, coupled: true, shuffled: true,
  lost: true, burned: true, cowAboard: true, foeHits: true, struck: true, stopped: true, boarded: true, felled: true,
};

/** Why nothing she keeps past a fight is got in one, and why what a win gives asks nothing of the fight. */
const NO_STAYING = "somebody who plays well would stay in a fight that is won for more of it";
const underWon = (w: Where): boolean => w.under?.includes("won") ?? false;

const TALLY: Field = {
  bad: (x, w, act) => {
    if (typeof x !== "string" || !Object.hasOwn(TALLIES, x)) return `counts ${JSON.stringify(x)}, nothing the train counts`;
    const reads = TALLIES[x as Tally];
    if (underWon(w) && reads !== "won") return `counts ${x} as a fight is won: ${NO_STAYING}`;
    switch (reads) {
      case "won":
        return w.under?.every((h) => h === "won") === true ? null : `counts ${x}, which is read only as a fight is won`;
      case "place":
        return w.face === "coupled" ? null : `counts ${x}, which only a carriage reads`;
      case "heard":
        return w.under !== null ? null : `counts ${x} and hears nothing`;
      case "taken":
        return w.taken ? null : "counts what was taken, and no act before it takes anything";
      case "cows":
        return act === "cows" ? null : `counts ${x}, which only the act cows reads`;
      default:
        return null;
    }
  },
};

/** A carriage's name, or a list of them. `more`: a word beside them (the cab). */
const who = (...more: readonly string[]): Field => ({
  bad: (x, w) => {
    if (more.includes(x as string)) return null;
    if (isObj(x)) return Object.keys(x).length === 1 && (atLeast(x["first"], 1) || atLeast(x["last"], 1)) ? null : `names ${JSON.stringify(x)}, not the first or the last so many`;
    if (typeof x !== "string" || !Object.hasOwn(WHOS, x)) return `names ${JSON.stringify(x)}, no carriage the train names`;
    if (x === "heard") return w.under !== null ? null : "names the carriage it heard about, and hears nothing";
    return w.face === "coupled" || !FROM_A_PLACE.includes(x as WhoName) ? null : `names ${x}, and ${{ played: "a card played", inDeck: "a card in the deck", bolted: "a fitting" }[w.face as Exclude<Said, "coupled">]} stands on no carriage`;
  },
});
/** The one carriage it is said of, and no other. */
const SELF: Field = { bad: (x, w, act) => (x === "self" ? who().bad(x, w, act) : `is ${JSON.stringify(x)}, not self`) };
const COND: Field = {
  bad: (x, w, act) => {
    if (!isObj(x) || Object.keys(x).some((k) => k !== "count" && k !== "least")) return `asks ${JSON.stringify(x)}, not for so many of a count`;
    return TALLY.bad(x["count"], w, act) ?? (x["least"] === undefined || atLeast(x["least"], 1) ? null : `asks for ${JSON.stringify(x["least"])}, not a whole number of 1 or more`);
  },
};
const HEARD: Field = must("a thing the train hears, or a list of them", (x) => (Array.isArray(x) ? x.length > 0 && x.every((h) => Object.hasOwn(HEARS, h)) : typeof x === "string" && Object.hasOwn(HEARS, x)));
const EQUAL: Field = { bad: (x, w, act) => (isObj(x) && atLeast(x["bps"], 1) ? TALLY.bad(x["of"], w, act) : `is ${JSON.stringify(x)}, not a share of a count`) };

const COUNT = { n: NUM, per: opt(TALLY), every: opt(EVERY), plus: opt(NUM), least: opt(NUM), up: opt(YES) } as const;

/** The fields of the member of a union that is named so: what the act, or what holds, takes beside its name. */
type FieldsOf<T, By extends PropertyKey, Name> = T extends Readonly<Record<By, infer N>> ? (Name extends N ? Exclude<keyof T, "do" | "what"> : never) : never;
type Fields<K extends PropertyKey> = Readonly<Record<K, Field>>;

const ACT: { readonly [K in Exclude<ActKind, "while">]: Fields<FieldsOf<Act, "do", K>> & { readonly what?: Field } } = {
  hit: { ...COUNT, to: opt(FOES), times: opt(SOME), timesPer: opt(TALLY), doubles: opt(TALLY), equal: opt(EQUAL), fells: opt(ACTS) },
  flag: { n: SOME, to: opt(FOES) },
  rattle: { n: SOME, to: opt(FOES) },
  strength: { n: SIGNED, to: opt(FOES) },
  throwOff: { to: opt(FOES) },
  block: { ...COUNT, equal: opt(EQUAL) },
  draw: COUNT,
  energy: COUNT,
  loseHealth: COUNT,
  heal: COUNT,
  scrip: COUNT,
  heat: { ...COUNT, back: opt(YES) },
  multiply: { what: oneOf("heat", "block"), by: oneOf(2, 3) },
  boiler: {},
  spend: { what: opt(oneOf("block", "energy", "scrip")), n: must("all, half or a whole number of 1 or more", (x) => x === "all" || x === "half" || atLeast(x, 1)), upTo: opt(YES), then: opt(ACTS), else: opt(ACTS) },
  burn: { n: oneOf(1, "all"), each: ACTS, else: opt(ACTS) },
  discard: { what: oneOf("hand", "cinder"), then: opt(ACTS) },
  activate: { who: who(), times: opt(SOME) },
  swap: { which: oneOf("ends", "sides"), activate: opt(YES), again: opt(YES) },
  destroy: { who: who(), to: opt(oneOf("hand")), then: opt(ACTS) },
  playLine: { who: oneOf("heard", "gone", "played"), n: opt(SOME), times: opt(SOME) },
  again: { n: SOME },
  hire: {},
  sitOut: { who: who() },
  highball: { per: opt(TALLY), clean: opt(YES) },
  cows: { ...COUNT, who: who("cab") },
  gather: { who: who("cab") },
  light: { who: who() },
  putOut: {},
  tune: { who: who() },
  copy: { who: who(), n: SOME },
  throw: { n: SOME, to: opt(oneOf("hand")) },
  drawTo: { n: SOME },
  shuffle: {},
  couple: { from: oneOf("draw", "discard", "lost", "hand", "cinder", "self"), n: must("all or a whole number of 1 or more", (x) => x === "all" || atLeast(x, 1)), times: opt(SOME) },
  stand: {},
  away: {},
  change: { less: opt(SOME) },
  return: { who: oneOf("self", "heard"), to: oneOf("hand", "train"), free: opt(oneOf("couple", "both")) },
  next: { ...COUNT, what: oneOf("draw", "energy", "block", "passes") },
  drag: { n: must("none or a whole number", (x) => x === "none" || (typeof x === "number" && Number.isInteger(x))) },
  if: { when: COND, then: ACTS, else: opt(ACTS) },
  on: {
    hears: HEARD, then: ACTS, who: opt(oneOf("self", "others", "ahead")), by: opt(oneOf("fire")), atLeast: opt(SOME), when: opt(COND), first: opt(SOME), nth: opt(NTH), every: opt(EVERY), inFight: opt(YES),
    till: opt(TILL), uses: opt(SOME),
  },
};

const N = { n: SOME } as const;
const NONE = {} as const;
const WHO = { who: who() } as const;
type Common = "first" | "inFight" | "till" | "uses";
const HOLD: { readonly [W in StandingName]: Fields<FieldsOf<Standing, "what", W>> } = {
  moreHeat: N, firstHeat: N, boilerEvery: N,
  moreBlock: N, blockToHeat: N, keepBlock: { n: opt(SOME) },
  noHits: NONE, decoy: NONE, worksBoarded: NONE,
  softer: N, holds: N, carHolds: N,
  takesAll: { to: opt(oneOf("hand")) }, saves: { rest: opt(YES), n: opt(SOME) },
  safe: WHO, tuned: WHO, twice: { ...WHO, in: opt(oneOf("highball")) }, fireproof: WHO,
  keepHand: NONE, keepEnergy: NONE, spills: NONE, sharedHerd: NONE, swingLay: { less: opt(must("all or a whole number of 1 or more", (x) => x === "all" || atLeast(x, 1))) }, deadMirror: { better: opt(YES) }, cowsGive: { who: opt(oneOf("ahead")) }, noWideOpen: NONE, seeTwo: NONE, noSmoke: NONE, freeLays: NONE, freeBack: NONE, freeCinders: NONE, noHand: NONE, moves: { who: opt(SELF), activate: opt(SOME) },
  handBack: N, oweHealth: N, playCinders: N, cheaper: N, comesBack: { n: NUM }, laidTimes: N, bothLines: { ...N, who: opt(SELF) }, alightTimes: N, burnLate: N, spareFires: N, startPasses: { n: EVERY }, morePasses: N, mirror: N, hitsMore: N, cowsCount: N, dragSlips: N,
  moreCars: { n: SIGNED }, boxcars: N, highballCost: { n: NUM }, fewerCinders: N, softCinders: { n: NUM },
  moreDraw: { n: SIGNED, from: opt(SOME) }, moreEnergy: { n: SIGNED, from: opt(SOME) },
  lastStand: N, restUpgrades: N, pickMore: N,
  noRest: NONE, restAndWork: NONE, knowsUnknown: NONE,
};
const COMMON: Fields<Common> = { first: opt(SOME), inFight: opt(YES), till: opt(TILL), uses: opt(SOME) };

/** The fields an act of a kind has, or why it is none. */
function fieldsOf(a: Readonly<Record<string, unknown>>): Readonly<Record<string, Field>> | string {
  const kind = a["do"];
  if (kind === "while") {
    const what = a["what"];
    return typeof what === "string" && Object.hasOwn(HOLD, what) ? { ...COMMON, ...HOLD[what as StandingName], what: YES } : `a while of ${JSON.stringify(what)}, nothing that holds on the train`;
  }
  if (typeof kind !== "string" || !Object.hasOwn(ACT, kind)) return `an unknown act ${JSON.stringify(kind)}`;
  // "The train makes no pass" and "you draw no hand" are the two promises with no number.
  if (kind === "next" && (a["what"] === "noPass" || a["what"] === "noHand")) return { what: oneOf("noPass", "noHand") };
  return ACT[kind as Exclude<ActKind, "while">] as unknown as Readonly<Record<string, Field>>;
}

/** Why a list of acts is not one of the language, or null: the first problem, in the train's words. */
function actsProblem(x: unknown, w: Where): string | null {
  if (!Array.isArray(x)) return "its acts are not a list";
  let taken = w.taken;
  for (const a of x) {
    const problem = actProblem(a, { ...w, taken });
    if (problem !== null) return problem;
    taken ||= TAKES.includes((a as Act).do);
  }
  return null;
}

/** The acts that take something, which `took` counts. */
const TAKES: readonly ActKind[] = ["spend", "burn", "discard", "destroy"];

function actProblem(a: unknown, w: Where): string | null {
  if (!isObj(a)) return "an act is not an object";
  const fields = fieldsOf(a);
  if (typeof fields === "string") return fields;
  const kind = String(a["do"]);
  const named = kind === "while" ? `while ${String(a["what"])}` : kind;
  const within: Where = { ...w, top: false, taken: w.taken || TAKES.includes(kind as ActKind) };
  const heard: Where = kind === "on" ? { ...within, under: [a["hears"]].flat() as Hears[] } : within;
  for (const [field, { optional, inside, bad }] of Object.entries(fields)) {
    if (kind === "while" && field === "what") continue;
    if (a[field] === undefined) {
      if (optional === true) continue;
      return `its ${named} says no ${field}`;
    }
    // What a listener does and asks is said under it; whom it is about is said of itself.
    const why = bad(a[field], field === "fells" ? { ...within, felled: true } : inside === true || field === "when" ? heard : w, kind);
    if (why !== null) return inside === true ? why : `its ${named}'s ${field} ${why}`;
  }
  const more = Object.keys(a).find((k) => k !== "do" && !Object.hasOwn(fields, k));
  if (more !== undefined) return `its ${named} says ${more}, which it does not take`;
  return misplaced(a as unknown as Act, w);
}

/** Why a well-made act can do nothing where it stands, or would never end; null where it may stand. */
function misplaced(a: Act, w: Where): string | null {
  // A Play line can activate carriages, so an answer has a carriage do one only where it may do that itself.
  const activates = a.do === "activate" || a.do === "highball" || a.do === "playLine" || (a.do === "swap" && a.activate === true);
  const startsCoupled = a.do === "couple" && a.from === "self";
  if (startsCoupled && !(w.face === "inDeck" && (w.under?.every((h) => h === "fight") ?? false))) return "a couple of itself that no card in the deck does as it hears a fight: it is how a card starts one coupled";
  // What a carriage or a fitting does as it hears activates nothing (language.ts, a listener): its own hit or Heat would set it off for ever.
  if ((activates || (a.do === "couple" && !startsCoupled)) && w.under !== null && !w.under.every((h) => MAY_ACTIVATE.includes(h) || (a.do === "couple" && h === "turnStart"))) return `a ${a.do} under an on that hears ${w.under.join(" or ")}: an answer activates carriages only as it hears ${MAY_ACTIVATE.join(", ")}`;
  if (a.do === "couple" && a.from === "cinder" && (typeof a.n !== "number" || "times" in a)) return "a couple of new Cinders that says all or times: it is so many, and each does once what the back carriage does";
  if (startsCoupled && (typeof a.n !== "number" || "times" in a)) return "a couple of itself that says all or times: so many cards come with it, and none activates before the first pass";
  if ((a.do === "scrip" || a.do === "heal") && !(w.under?.every((h) => h === "fight" || h === "won") ?? false)) return `a ${a.do} inside a fight, and she keeps it past the fight: ${NO_STAYING}`;
  if (a.do === "on" && hearsOf(a).includes("won") && [a.atLeast, a.first, a.nth, a.every, a.uses].some((x) => x !== undefined)) return `an on that hears only some fights won: ${NO_STAYING}`;
  if ((a.do === "stand" || a.do === "away") && (w.face !== "played" || !w.top)) return `a ${a.do} that is no act of a Play side by itself: it is where the card played goes`;
  if (a.do === "change" && w.face !== "played") return `a change on ${w.face === "coupled" ? "a Couple side" : "a fitting"}: the train would come off with each pass`;
  if (a.do === "change" && w.under !== null) return "a change under an on: the train comes off as the card is played, and by no answer";
  if (a.do === "on" && a.by !== undefined && !hearsOf(a).every((h) => h === "lost")) return `an on that hears ${hearsOf(a).join(" or ")} by ${a.by}: only a carriage lost is lost by something`;
  if (a.do === "return" && a.free !== undefined && a.to !== "hand") return "a return to the train that is free: nobody couples it";
  if (a.do === "burn" && a.n === "all" && flatActs(a.each).some((x) => x.do === "throw" && x.n > 1)) return "a burn of every Cinder that throws 2 for each: they double with every carriage that does it, without end";
  if (a.do === "highball" && w.face === "coupled") return "a highball on a Couple side: a pass starts no pass";
  if (a.do === "swap" && a.which === "sides" && w.face !== "coupled") return "a swap of the sides on a Play side: a card played stands on no carriage";
  if (a.do === "playLine" && a.who === "heard" && w.under === null) return "a playLine of the carriage it heard, and it hears nothing";
  if (a.do === "playLine" && a.who === "gone" && !w.taken) return "a playLine of what it destroyed, and it destroys nothing before it";
  if (a.do === "playLine" && a.who === "played" && w.face !== "coupled") return "a playLine of the last cards played, and no carriage does it: only a carriage repeats what was played";
  if (a.do === "playLine" && a.n !== undefined && a.who !== "played") return "a playLine of so many cards, and only the last cards played are so many";
  if (a.do === "hire" && !w.felled && !(w.under?.includes("felled") ?? false)) return "a hire with no foe that fell: it stands under a hit's fells, or an on that hears felled";
  if (a.do === "return" && a.who === "heard" && w.under === null) return "a return of what it heard, and it hears nothing";
  if (a.do === "while" && a.what === "bothLines" && a.who === "self" && w.place !== true) return "a bothLines of itself on a card: it is asked as a card is laid, and that one stands nowhere yet; only a rider's carriage says it";
  if (a.do !== "on" && a.do !== "while") return null;
  if (w.face !== "played" && w.top) return a.till === undefined && a.uses === undefined ? null : `its ${a.do} says how long it lasts, and it lasts as long as it rides the train`;
  if (w.face !== "played" && w.under === null) return `an ${a.do} inside another act of a Couple side: it is a rule, read only where it stands alone`;
  if (a.till === undefined) return `its ${a.do} does not say how long it lasts (till)`;
  return a.do === "on" && hearsOf(a).some((h) => h === "fight" || h === "won") ? "a card hears a fight start or end, and it is played in between" : null;
}

/** Why a side of a card is not said in the language, or null. */
export const sideProblem = (acts: unknown, face: "played" | "coupled"): string | null => actsProblem(acts, { face, under: null, top: true, taken: false });

/** Why what a card does by being in the deck is not said in the language, or null. */
export function inDeckProblem(rules: unknown): string | null {
  const problem = actsProblem(rules, { face: "inDeck", under: null, top: true, taken: false });
  if (problem !== null) return problem;
  const act = (rules as readonly Act[]).find((a) => a.do !== "on" || !hearsOf(a).every((h) => h === "fight" || h === "won"));
  return act === undefined ? null : `a ${act.do} that hears no fight start and none won: a card in the deck is nowhere in between`;
}

/** Why the rules of a rider's carriage (content/riders.ts `Carriage`) are not said in the language, or null: those of a Couple side that hears and holds, and does nothing by itself as its card activates. */
export function placeProblem(rules: unknown): string | null {
  const problem = actsProblem(rules, { face: "coupled", under: null, top: true, taken: false, place: true });
  if (problem !== null) return problem;
  const act = (rules as readonly Act[]).find((a) => a.do !== "on" && a.do !== "while");
  return act === undefined ? null : `a ${act.do} standing alone: a rider's carriage only hears and holds, for it is the card on it that activates`;
}

/** Why the rules of a fitting are not said in the language, or null. */
export function rulesProblem(rules: unknown): string | null {
  const problem = actsProblem(rules, { face: "bolted", under: null, top: true, taken: false });
  if (problem !== null) return problem;
  const act = (rules as readonly Act[]).find((a) => a.do !== "on" && a.do !== "while");
  return act === undefined ? null : `a ${act.do} standing alone: a fitting only hears and holds, for it is no carriage`;
}
