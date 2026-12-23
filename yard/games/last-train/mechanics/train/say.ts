// The pieces every word's sentence is made of: a number as a person says it, clauses joined into a run, a carriage's name.
// A row's `says` (rows.ts) gives a `Part`; words.ts puts a face's parts together.

import type { CarName, Listen, Till, Who } from "../types.ts";
import { carNamed } from "../types.ts";
import type { HearsRow, Part, Place, Saying } from "./rows.ts";

/** A small whole number as a person says it; a larger one as digits. */
export function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

/** A place in a row, as a person says it: "third". */
export function ordinal(n: number): string {
  const said = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n];
  if (said !== undefined && said !== "") return said;
  const end = n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th";
  return `${n}${end}`;
}

export const capital = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
export const times = (k: number): string => (k === 2 ? "twice" : `${numberWord(k)} times`);
/** " twice" for an act done twice; nothing for one done once. */
export const often = (k: number | undefined): string => (k === undefined || k === 1 ? "" : ` ${times(k)}`);
/** How often a carriage is activated on top of its own turn: "again", "twice more". */
export const moreTimes = (k: number | undefined): string => (k === undefined || k === 1 ? "again" : `${times(k)} more`);
export const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);
export const cinders = (n: number): string => (n === 1 ? "1 Cinder" : `${n} Cinders`);
export const cows = (n: number): string => (n === 1 ? "a cow" : `${n} cows`);

export const clause = (c: string): Part => ({ alone: false, clause: c });
export const alone = (...sentences: string[]): Part => ({ alone: true, sentences });

/** Clauses as one run: "a and b", "a, b and c"; a "gain" after a "gain" drops its verb ("gain 2 Heat and 5 Block"). */
export function andList(cs: readonly string[]): string {
  const said = cs.map((c, i) => (i > 0 && c.startsWith("gain ") && cs[i - 1]!.startsWith("gain ") ? c.slice("gain ".length) : c));
  if (said.length <= 1) return said[0] ?? "";
  return `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]!}`;
}

/** A sentence from a lower-case run: its first letter up, a stop at the end. */
export const sentence = (s: string): string => `${capital(s)}${/[.!?]$/.test(s) ? "" : "."}`;

/** A carriage the train's rules name, on a card. The owner's Double Shift says "the preceding carriage" (`activate`). */
export const CAR: Readonly<Record<CarName, string>> = { ahead: "the carriage ahead", behind: "the carriage behind", rear: "your back carriage", front: "your front carriage" };

/** Where a carriage's name looks from a carriage, as a sentence says it. */
export const SIDE: Readonly<Record<CarName, string>> = { ahead: "ahead of it", behind: "behind it", front: "at the front", rear: "at the back" };

export const isCarName = (who: unknown): who is CarName => typeof who === "string" && Object.hasOwn(CAR, who);

/** The carriage a name reaches from a place, or null. */
export const reach = (name: CarName, p: Place): number | null => carNamed(p.coupled, name, p.flatcar);

/**
 * 2026-12-13, LN216: the owner's Coal Shovel, "Generate 2 Heat.": Heat is generated, by a card played as by a carriage, and
 * by no other word. "In the last pass", never bare "last pass", here and in every tally: the latest pass is as a rule this
 * same turn's, and bare it read as last turn's.
 */
export const madeBy = (w: Saying): string => (w.face === "coupled" ? "your train generated this pass" : "your train generated in the last pass");
export const asMuch = (k: number): string => (k === 1 ? "as much" : `${times(k)} as much`);

/** The carriage a thing heard is about, as a listener names it: "a carriage", "another carriage". */
export const aCarriage = (who: "self" | "others" | "ahead" | undefined): string => (who === "self" ? "this carriage" : who === "others" ? "another carriage" : who === "ahead" ? "the carriage ahead" : "a carriage");

/** Until when what a played card leaves behind lasts. */
export const LASTS: Readonly<Record<Till, string>> = { pass: "for the rest of this pass", turnEnd: "for the rest of this turn", nextTurn: "until your next turn", fight: "for the rest of this fight" };

/**
 * How a listener's sentence opens: whenever the thing happens, or only which times of it, a turn's or a fight's. Two things
 * heard read as one: "whenever a foe climbs aboard a carriage or hits one".
 */
export function opening(rows: readonly HearsRow[], a: Listen): string {
  const until = a.till === undefined ? "" : `${LASTS[a.till]}, `;
  const own = rows.map((r) => r.opens?.(a) ?? null);
  if (own.some((o) => o !== null)) return until + rows.map((r, i) => (i === 0 ? (own[0] ?? `whenever ${r.says(a)}`) : (own[i] ?? r.says(a)).replace(/^(whenever|when) /, ""))).join(" or ");
  const thing = rows.map((r) => r.says(a)).join(" or ");
  const span = a.inFight === true ? "each fight" : "each turn";
  if (a.first !== undefined) return `${until}the first ${a.first === 1 ? "time" : `${numberWord(a.first)} times`} ${span} ${thing}`;
  if (a.nth !== undefined) return `${until}the ${a.nth.map(ordinal).join(" and the ")} time ${span} ${thing}`;
  if (a.every !== undefined) return `${until}every ${ordinal(a.every)} time ${span} ${thing}`;
  return `${until}whenever ${thing}`;
}

/** The carriages a word names, on a card: "your back carriage", "your two back carriages", "every other carriage". */
export function carriagesOf(who: Who, w: Saying): string {
  if (typeof who === "object") {
    const [n, end] = "first" in who ? [who.first, "front"] : [who.last, "back"];
    return n === 1 ? `your ${end} carriage` : `your ${numberWord(n)} ${end} carriages`;
  }
  switch (who) {
    case "ahead":
    case "behind":
    case "rear":
    case "front":
      return CAR[who];
    case "self":
      return "this carriage";
    case "heard":
      return "that carriage";
    case "sides":
      return "the carriages on either side";
    case "all":
      return "every carriage";
    case "others":
      return w.face === "coupled" ? "every other carriage" : "every carriage";
    case "allAhead":
      return "every carriage ahead";
    case "heaters":
      return w.face === "coupled" ? "every carriage that generated Heat this pass" : "every carriage that generated Heat in the last pass";
    case "cowed":
      return "every carriage with a cow aboard";
  }
}
