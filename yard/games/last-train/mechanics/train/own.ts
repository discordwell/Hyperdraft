// A sentence of a card's own (types.ts `CardData.own`), for a side whose acts' words do not read well. Its numbers are the
// acts', named in braces, so the sentence and what the card does never differ:
//
//   {hit}            the `n` of the side's first hit; {block#2} the second block's; {keepBlock} a while's, by what holds
//   {hit.plus}       another of its fields: plus, times, least, every, first, uses, nth, atLeast, from, by, bps
//   {hit.times|times} the number as a word says it: "twice". Also |cards "a card", |cinders "1 Cinder", |cows "2 cows",
//                    |word "three", |nth "third"
//   {ahead} {behind} {front} {rear}   the carriage, by its number where the card stands on the train
//
// A cow aboard adds to the numbers of a hit and a block here as it does in the acts' own words.

import type { Act, ByTier, OwnWords } from "../types.ts";
import { flatActs } from "../types.ts";
import type { Saying } from "./rows.ts";
import { CAR, SIDE, cards, cinders, cows, isCarName, numberWord, ordinal, reach, times } from "./say.ts";

const MARK = /\{([a-zA-Z]+)(?:#(\d+))?(?:\.([a-zA-Z]+))?(?:\|([a-z]+))?\}/g;

const SAID: Readonly<Record<string, (n: number) => string>> = { times, cards, cinders, cows, word: numberWord, nth: ordinal };

type Fields = Readonly<Record<string, unknown>>;

/** What an act is called in a mark: its kind, or for a `while` what holds. */
const nameOf = (a: Act): string => (a.do === "while" ? a.what : a.do);

/** The number an act's field holds, as a list: `nth` may name several, `when` its `least`, `equal` its share. */
function numbersOf(a: Act, field: string): readonly number[] {
  const f = a as unknown as Fields;
  const x = field === "least" && isRecord(f["when"]) ? f["when"]["least"] : field === "bps" && isRecord(f["equal"]) ? f["equal"]["bps"] : f[field];
  return typeof x === "number" ? [x] : Array.isArray(x) && x.every((n) => typeof n === "number") ? x : [];
}
const isRecord = (x: unknown): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);

/** The act a mark names, or undefined. */
const actNamed = (acts: readonly Act[], name: string, nth: string | undefined): Act | undefined => flatActs(acts).filter((a) => nameOf(a) === name)[nth === undefined ? 0 : Number(nth) - 1];

/** The sentence of a tier: one for both, or one for each. */
export const ownAt = (own: OwnWords, tier: 0 | 1): string => (typeof own === "string" ? own : (own as ByTier<string>)[tier]);

/** A card's own sentence said with its acts' numbers. */
export function ownWords(sentence: string, acts: readonly Act[], w: Saying): string {
  return sentence.replace(MARK, (mark, name: string, nth: string | undefined, field: string | undefined, how: string | undefined) => {
    if (isCarName(name)) {
      if (w.place === null) return CAR[name];
      const f = reach(name, w.place);
      return f === null ? `no carriage ${SIDE[name]}` : `carriage ${f}`;
    }
    const act = actNamed(acts, name, nth);
    const ns = act === undefined ? [] : numbersOf(act, field ?? "n");
    if (act === undefined || ns.length === 0) return mark;
    const more = (act.do === "hit" || act.do === "block") && (field === undefined || field === "plus") ? w.cows : 0;
    const say = how === undefined ? String : (SAID[how] ?? String);
    // What takes something away says so itself: "draw {moreDraw} fewer".
    return ns.map((n) => say(Math.abs(n + more))).join(" or ");
  });
}

/** The fields of an act that a sentence must say, where they hold a number. */
const TO_SAY = ["n", "plus", "times", "least", "every", "first", "uses", "nth", "atLeast", "bps"];

/** What is wrong with a card's own sentence beside its acts, or null: a mark that names nothing, a digit of its own, or a number of an act that it leaves out (a 1 may be said in a word). */
export function ownProblem(sentence: string, acts: readonly Act[]): string | null {
  const said = new Set<string>();
  for (const [mark, name, nth, field = "n", how] of sentence.matchAll(MARK)) {
    if (isCarName(name)) continue;
    const act = actNamed(acts, name!, nth);
    if (act === undefined || numbersOf(act, field).length === 0) return `${mark} names no number of its acts`;
    if (how !== undefined && !Object.hasOwn(SAID, how)) return `${mark} is said as ${how}, and a number is said as ${Object.keys(SAID).join(", ")}`;
    said.add(`${flatActs(acts).indexOf(act)}.${field}`);
  }
  const bare = sentence.replace(MARK, "").match(/\d+/);
  if (bare !== null) return `it says ${bare[0]}, and a number stands as a mark for its act's ({hit}, {block.plus})`;
  for (const [i, act] of flatActs(acts).entries()) {
    const left = TO_SAY.find((field) => !said.has(`${i}.${field}`) && numbersOf(act, field).some((n) => Math.abs(n) !== 1 && !(field === "n" && n === 0)));
    if (left !== undefined) return `it leaves out ${nameOf(act)}'s ${left}`;
  }
  return null;
}
