// What every card is made of: a hit, what a card asks (`if`), what it hears (`on`) and what it holds (`while`), with the
// counts and the moments a hit is read by. Every row here is built (rows.ts says what a row is).

import type { ActOf, Listen, Tally } from "../../types.ts";
import { SCALE_COUNTS, hearsOf } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { ask, stay } from "../acts.ts";
import { counted, inner, plain, shareSaid, withCows } from "../face.ts";
import type { Family, Part, Saying } from "../rows.ts";
import { LASTS, aCarriage, alone, clause, numberWord, often, opening, times } from "../say.ts";
import { hit } from "../strike.ts";
import { hearsRow, holdRow, tallyRow } from "../table.ts";
import type { Pricing } from "../worth.ts";
import { FELLS, MEANS, TURNS } from "../worth.ts";

/** Whom a hit lands on, after "damage". */
const TO: Readonly<Record<NonNullable<ActOf<"hit">["to"]>, string>> = { all: " to every foe", aboard: " to every foe standing on a carriage", heard: " to that foe" };
/** How many foes that is in a typical fight. */
const FOES: Readonly<Record<NonNullable<ActOf<"hit">["to"]>, number>> = { all: MEANS.foes, aboard: 0.4, heard: 1 };

function hitSays(a: ActOf<"hit">, w: Saying): Part {
  const c = withCows(a, w);
  const deal = (n: number): string => `deal ${n} damage${a.to === undefined ? "" : TO[a.to]}${often(a.times)}`;
  const parts: string[] = [];
  let joins = false;
  if (a.equal !== undefined) {
    parts.push(`deal damage equal to ${shareSaid(a.equal)}${a.to === undefined ? "" : TO[a.to]}${c.n === 0 ? "" : `, plus ${c.n}`}`);
    joins = true;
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
    parts.push(`if the foe falls, ${inner(a.fells, w)}`);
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

/** "Deal 6 damage, twice if a carriage has repeated this turn", "Deal 3 damage; 9 if you've drawn an extra card", or both sides in full. */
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
    return a.first === 1 ? "the first card you play each turn activates this carriage again" : `the first ${numberWord(a.first)} cards you play each turn activate this carriage once each`;
  }
  const asks = a.when === undefined ? "" : `, ${tallyRow(a.when.count).asks(a.when.least ?? 1, w.face)}`;
  return `${opening(hearsOf(a).map(hearsRow), a)}${asks}, ${inner(a.then, w)}`;
}

/** How often a listener answers: in a turn, or for one a card played has left for so many times (`uses`), in the fight it has left. */
function answersOften(a: Listen, v: Pricing): number {
  const often = hearsOf(a).reduce((n, h) => n + hearsRow(h).often, 0) * (a.when === undefined ? 1 : v.found(a.when));
  if (a.uses !== undefined) return Math.min(a.uses, often * (a.till === "fight" ? TURNS / 2 : 1));
  if (a.nth !== undefined) return a.nth.reduce((n, k) => n + Math.min(1, often / k), 0);
  if (a.every !== undefined) return often / a.every;
  return a.first === undefined ? often : Math.min(a.first, often);
}

const above0 = (r: Readonly<Record<string, number>>): number => Object.values(r).filter((n) => n > 0).length;

export const BASE: Family<"hit" | "if" | "on" | "while", "hitCars" | "took" | "tookCost" | "heard", "dealt" | "hits", "hitsMore" | "spills"> = {
  acts: {
    hit: { does: hit, says: hitSays, worth: hitWorth },
    if: { does: ask, says: ifSays, worth: (a, v) => v.either(v.found(a.when), a.then, a.else) },
    on: { does: (ctx, a, d) => stay(ctx, a, d), says: (a, w) => alone(onSays(a, w)), worth: (a, v) => answersOften(a, v) * v.acts(a.then) },
    while: { does: (ctx, a, d) => stay(ctx, a, d), says: (a, w) => holdRow(a.what).says(a as never, w), worth: (a) => holdRow(a.what).worth(a as never) },
  },
  tallies: {
    hitCars: {
      reads: (ctx) => above0(ctx.s.run.damage),
      each: "carriage that just did damage",
      asks: (least) => `if ${least === 1 ? "a carriage" : `${least} carriages`} just did damage`,
      mean: 1.5,
      grows: SCALE_COUNTS.hits,
    },
    // What the act before took is said there: "Spend all your Heat. Deal 4 damage for each."
    took: { reads: (_ctx, d: Doing) => d.took, each: "", many: "", asks: () => "if you did", mean: 1 },
    tookCost: { reads: (_ctx, d: Doing) => d.tookCost ?? 0, each: "energy it cost", asks: (least) => `if it cost ${least} or more`, mean: 1 },
    heard: { reads: (_ctx, d: Doing) => d.about?.n ?? 0, each: "", many: "of it", asks: (least) => `if it was ${least} or more`, mean: 2 },
  },
  hears: {
    // 2026-12-13, LN216: the owner's Salvage Crew, "Whenever a carriage deals damage, draw a card."
    dealt: { says: (which) => `${aCarriage(which.who)} deals damage`, often: 1.5, grows: SCALE_COUNTS.hits },
    // One hit of several is heard by itself, which "each time" tells from a carriage that has dealt its damage.
    hits: { says: (which) => `${aCarriage(which.who)} hits a foe`, opens: (which) => (which.first === undefined ? `each time ${aCarriage(which.who)} hits a foe` : null), often: 2, grows: SCALE_COUNTS.hits },
  },
  holds: {
    spills: { stack: "any", says: () => alone("what a hit has left over when a foe falls hits the next one"), worth: () => FELLS * 6 },
    hitsMore: { stack: "add", says: (a) => clause(`${a.till === undefined ? "" : `${LASTS[a.till]}, `}your carriages' hits deal ${a.n} more`), worth: (a) => a.n * 2 },
  },
};
