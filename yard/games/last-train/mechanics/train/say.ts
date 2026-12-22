// The pieces every word's sentence is made of: a number as a person says it, clauses joined into a run, a carriage's name.
// A row's `says` (rows.ts) gives a `Part`; words.ts puts a face's parts together.

import type { CarName, Who } from "../types.ts";
import { carNamed } from "../types.ts";
import type { Part, Place, Saying } from "./rows.ts";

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
export const CAR: Readonly<Record<CarName, string>> = { ahead: "the carriage ahead", behind: "the next carriage", rear: "your back carriage", front: "your front carriage" };

/** Where a carriage's name looks from a carriage, as a sentence says it. */
export const SIDE: Readonly<Record<CarName, string>> = { ahead: "ahead of it", behind: "behind it", front: "at the front", rear: "at the back" };

export const isCarName = (who: unknown): who is CarName => typeof who === "string" && Object.hasOwn(CAR, who);

/** The carriage a name reaches from a place, or null. */
export const reach = (name: CarName, p: Place): number | null => carNamed(p.coupled, name, p.flatcar);

/** 2026-12-13, LN216: the owner's Coal Shovel, "Generate 2 Heat.": a carriage generates its Heat; a card played gains it. */
export const makes = (w: Saying): string => (w.face === "coupled" ? "generate" : "gain");
export const madeBy = (w: Saying): string => (w.face === "coupled" ? "your train has made this pass" : "your train made in the last pass");
export const asMuch = (k: number): string => (k === 1 ? "as much" : `${times(k)} as much`);

/** The carriage a thing heard is about, as a listener names it: "a carriage", "another carriage". */
export const aCarriage = (who: "self" | "others" | "ahead" | undefined): string => (who === "self" ? "this carriage" : who === "others" ? "another carriage" : who === "ahead" ? "the carriage ahead" : "a carriage");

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
      return w.face === "coupled" ? "every carriage that has made Heat this pass" : "every carriage that made Heat in the last pass";
    case "cowed":
      return "every carriage with a cow aboard";
  }
}
