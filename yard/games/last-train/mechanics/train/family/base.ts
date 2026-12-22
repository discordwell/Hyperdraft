// What every card is made of: a hit, what a card asks (`if`), what it hears (`on`) and what it holds (`while`), with the
// counts and the moments a hit is read by. Every row here is built (rows.ts says what a row is).

import type { ActOf, Listen, Tally } from "../../types.ts";
import { SCALE_COUNTS, hearsOf } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { ask, stay } from "../acts.ts";
import { counted, inner, plain, withCows } from "../face.ts";
import type { Family, Part, Saying } from "../rows.ts";
import { LASTS, aCarriage, alone, clause, numberWord, often, opening, times } from "../say.ts";
import { hit } from "../strike.ts";
import { hearsRow, holdRow, tallyRow } from "../table.ts";
import type { Pricing } from "../worth.ts";
import { FELLS, MEANS } from "../worth.ts";

/** Whom a hit lands on, after "damage". */
const TO: Readonly<Record<NonNullable<ActOf<"hit">["to"]>, string>> = { all: " to every foe", aboard: " to every foe standing on a carriage", heard: " to that foe" };
/** How many foes that is in a typical fight. */
const FOES: Readonly<Record<NonNullable<ActOf<"hit">["to"]>, number>> = { all: MEANS.foes, aboard: 0.4, heard: 1 };

/** A share of what you have, as a hit says it: "half of your Block". */
function share(of: Tally, bps: number): string {
  const whole = tallyRow(of).whole ?? of;
  if (bps === 10000) return whole;
  if (bps === 5000) return `half of ${whole}`;
  if (bps === 15000) return `one and a half times ${whole}`;
  return bps % 10000 === 0 ? `${times(bps / 10000)} ${whole}` : `${bps / 100}% of ${whole}`;
}

function hitSays(a: ActOf<"hit">, w: Saying, prev: Parameters<Family<"hit", never, never, never>["acts"]["hit"]["says"]>[2]): Part {
  const c = withCows(a, w);
  const deal = (n: number): string => `deal ${n} damage${a.to === undefined ? "" : TO[a.to]}${often(a.times)}`;
  const parts: string[] = [];
  let joins = false;
  if (a.equal !== undefined) {
    parts.push(`deal damage equal to ${share(a.equal.of, a.equal.bps)}${a.to === undefined ? "" : TO[a.to]}${c.n === 0 ? "" : `, and ${c.n} more`}`);
    joins = true;
  } else if (c.per === "took" && prev?.do === "spend" && prev.upTo === true) {
    // The Heat it asks for is said in the hit itself: "for each Heat you spend, up to 5".
    parts.push(`${c.plus === undefined ? deal(c.n) : `${deal(c.plus)}, and ${c.n} more`} for each ${prev.what === "block" ? "Block" : prev.what === "energy" ? "energy" : "Heat"} you spend, up to ${prev.n}`);
  } else {
    const p = counted(c, w, deal);
    joins = !p.alone;
    parts.push(...(p.alone ? p.sentences : [p.clause]));
  }
  if (a.timesPer !== undefined) {
    parts.push(`${parts.pop()!}, and again for each ${eachOf(a.timesPer, w)}`);
    joins = false;
  }
  if (a.doubles !== undefined) {
    parts.push(`it doubles for each ${eachOf(a.doubles, w)}`);
    joins = false;
  }
  if (a.fells !== undefined) {
    parts.push(`if it fells the foe, ${inner(a.fells, w)}`);
    joins = false;
  }
  return joins ? clause(parts[0]!) : alone(...parts);
}

const eachOf = (of: Tally, w: Saying): string => {
  const { each } = tallyRow(of);
  return each === null ? "" : typeof each === "string" ? each : each[w.face];
};

function hitWorth(a: ActOf<"hit">, v: Pricing): number {
  const share = a.equal === undefined ? 0 : (tallyRow(a.equal.of).mean * a.equal.bps) / 10000;
  const rounds = (a.times ?? 1) + (a.timesPer === undefined ? 0 : tallyRow(a.timesPer).mean);
  const grown = a.doubles === undefined ? 1 : 2 ** tallyRow(a.doubles).mean;
  return (v.count(a) + share) * rounds * grown * (a.to === undefined ? 1 : FOES[a.to]) + FELLS * v.acts(a.fells ?? []);
}

/** "Deal 6 damage, twice if a carriage has repeated this turn", "Deal 3 damage; 9 if you've drawn past your hand", or both sides in full. */
function ifSays(a: ActOf<"if">, w: Saying): Part {
  const asks = tallyRow(a.when.count).asks(a.when.least ?? 1, w.face);
  const [yes, no] = [a.then.length === 1 ? a.then[0] : undefined, a.else?.length === 1 ? a.else[0] : undefined];
  const otherwise = plain(no, w);
  if (yes !== undefined && yes.do === no?.do && otherwise !== null) {
    if (yes.do === "hit" && yes.times !== undefined) {
      const { times: k, ...once } = yes;
      if (plain(once, w)?.say === otherwise.say) return alone(`${otherwise.say}, ${times(k)} ${asks}`);
    }
    const then = plain(yes, w);
    if (then !== null) return alone(`${otherwise.say}; ${then.n} ${asks}`);
  }
  // "Spend it all" just after the Heat it asks for.
  const then = inner(a.then, w).replace(/^spend all your Heat/, a.when.count === "heat" ? "spend it all" : "$&");
  return alone(`${asks}, ${then}${a.else === undefined ? "" : `; if not, ${inner(a.else, w)}`}`);
}

/** A listener's sentence: what it hears, then what it does. */
function onSays(a: Listen, w: Saying): string {
  const [only] = a.then;
  if (a.first !== undefined && hearsOf(a).includes("played") && a.then.length === 1 && only?.do === "activate" && only.who === "self") {
    if (a.first <= 2) return `the first card you play each turn activates this carriage again${a.first === 2 ? ", and so does the second" : ""}`;
    return `the first ${numberWord(a.first)} cards you play each turn each activate this carriage again`;
  }
  const asks = a.when === undefined ? "" : `, ${tallyRow(a.when.count).asks(a.when.least ?? 1, w.face)}`;
  return `${opening(hearsOf(a).map(hearsRow), a)}${asks}, ${inner(a.then, w)}`;
}

/** How often in a turn a listener answers. */
function answersOften(a: Listen, v: Pricing): number {
  const often = hearsOf(a).reduce((n, h) => n + hearsRow(h).often, 0) * (a.when === undefined ? 1 : v.found(a.when));
  if (a.nth !== undefined) return a.nth.reduce((n, k) => n + Math.min(1, often / k), 0);
  if (a.every !== undefined) return often / a.every;
  return a.first === undefined ? often : Math.min(a.first, often);
}

const above0 = (r: Readonly<Record<string, number>>): number => Object.values(r).filter((n) => n > 0).length;

export const BASE: Family<"hit" | "if" | "on" | "while", "hitCars" | "took" | "heard", "dealt" | "hits", "hitsMore"> = {
  acts: {
    hit: { does: hit, says: hitSays, worth: hitWorth },
    if: { does: ask, says: ifSays, worth: (a, v) => v.either(v.found(a.when), a.then, a.else) },
    on: { does: (ctx, a, d) => stay(ctx, a, d), says: (a, w) => alone(onSays(a, w)), worth: (a, v) => answersOften(a, v) * v.acts(a.then) },
    while: { does: (ctx, a, d) => stay(ctx, a, d), says: (a, w) => holdRow(a.what).says(a as never, w), worth: (a) => holdRow(a.what).worth(a as never) },
  },
  tallies: {
    hitCars: {
      reads: (ctx) => above0(ctx.s.run.damage),
      each: { played: "carriage that dealt damage in the last pass", coupled: "carriage that has dealt damage this pass" },
      asks: (least) => `if ${least === 1 ? "a carriage has" : `${least} carriages have`} dealt damage this pass`,
      mean: 1.5,
      grows: SCALE_COUNTS.hits,
    },
    // What the act before took is said there: "Spend all your Heat. Deal 4 damage for each."
    took: { reads: (_ctx, d: Doing) => d.took, each: "", many: "", asks: () => "if you did", mean: 1 },
    heard: { reads: (_ctx, d: Doing) => d.about?.n ?? 0, each: "", many: "of it", asks: (least) => `if it was ${least} or more`, mean: 2 },
  },
  hears: {
    // 2026-12-13, LN216: the owner's Salvage Crew, "Whenever a carriage deals damage, draw a card."
    dealt: { says: (which) => `${aCarriage(which.who)} deals damage`, often: 1.5, grows: SCALE_COUNTS.hits },
    // One hit of several is heard by itself, which "each time" tells from a carriage that has dealt its damage.
    hits: { says: (which) => `${aCarriage(which.who)} hits a foe`, opens: (which) => (which.first === undefined ? `each time ${aCarriage(which.who)} hits a foe` : null), often: 2, grows: SCALE_COUNTS.hits },
  },
  holds: {
    hitsMore: { stack: "add", says: (a) => clause(`${a.till === undefined ? "" : `${LASTS[a.till]}, `}your carriages' hits deal ${a.n} more`), worth: (a) => a.n * 2 },
  },
};
