// A face's words: what the rows of its acts say (rows.ts `says`), put together. What more than one row says its words with
// is here too: a number and what it grows by (`counted`), and the acts inside another act (`inner`, `without`).

import type { Act, AshTuning, Count, Share, TrainTuning } from "../types.ts";
import { ASH_TUNING } from "../ash/tuning.ts";
import type { Face, Part, Place, Saying } from "./rows.ts";
import { alone, andList, clause, sentence, times } from "./say.ts";
import { actRow, tallyRow } from "./table.ts";
import { TRAIN_TUNING } from "./tuning.ts";

/** Acts as one lower-case run with no stop, for the inside of a sentence ("draw 2 cards and gain 1 energy"). */
export function inner(acts: readonly Act[], w: Saying): string {
  return andList(partsOf(acts, w).map((p) => (p.alone ? p.sentences.join(" and ") : p.clause)));
}

/** The parts of a face's acts, in order; an act that another says for it has none. */
export function partsOf(acts: readonly Act[], w: Saying): Part[] {
  return acts
    .map((a, i) => {
      const row = actRow(a.do);
      const there = w.place === null ? null : row.there?.(a as never, w, w.place);
      return there ?? row.says(a as never, w, acts[i - 1] ?? null);
    })
    .filter((p) => !p.alone || p.sentences.length > 0);
}

/** What a count grows by, as a card says it after the number: "for each repeat this turn", "for every 3 cards you've drawn", "if the carriage ahead made Heat this pass"; bare "for each" of what the act before took. */
export function forEach(c: Count, w: Saying): string {
  if (c.per === undefined) return "";
  const row = tallyRow(c.per);
  if (row.each === null) return row.asks(1, w.face);
  const each = typeof row.each === "string" ? row.each : row.each[w.face];
  if (c.every !== undefined) return `for every ${c.every} ${row.many ?? `${each}s`}${c.up === true ? ", rounded up" : ""}`;
  if (each === "") return "for each";
  return each.startsWith("other carriage") ? `for every ${each}` : `for each ${each}`;
}

/**
 * A count as a card says it: `say(n)` for the number ("deal 4 damage"), and what its tally adds to it ("plus 4 for each
 * repeat this turn"). A tally that is a yes or a no gives the whole number it comes to ("generate 4 Heat;
 * 8 if the carriage ahead generated Heat this pass"). A number that grows is a sentence of its own. In the hand one that
 * grows with Cinders says first what it comes to now ("gain 34 Block: 7, plus 3 for each Cinder you have").
 */
export function counted(c: Count, w: Saying, say: (n: number) => string): Part {
  const least = c.least === undefined ? "" : `, and at least ${c.least}`;
  if (c.per === undefined) return clause(say(c.n + (c.plus ?? 0)));
  if (c.per === "cinders" && c.plus !== undefined && (w.cinders ?? 0) > 0) return alone(`${say(c.plus + c.n * w.cinders!)}: ${c.plus}, plus ${c.n} ${forEach(c, w)}${least}`);
  if (c.plus === undefined) return alone(`${say(c.n)} ${forEach(c, w)}${least}`);
  if (tallyRow(c.per).each === null && c.least === undefined) return alone(`${say(c.plus)}; ${c.plus + c.n} ${forEach(c, w)}`);
  return alone(`${say(c.plus)}, plus ${c.n} ${forEach(c, w)}${least}`);
}

/** A share of what you have, as an act says it: "half of your Block". */
export function shareSaid({ of, bps }: Share): string {
  const whole = tallyRow(of).whole ?? of;
  if (bps === 10000) return whole;
  if (bps === 5000) return `half of ${whole}`;
  if (bps === 15000) return `one and a half times ${whole}`;
  return bps % 10000 === 0 ? `${times(bps / 10000)} ${whole}` : `${bps / 100}% of ${whole}`;
}

/** A whole share of things counted, as so many for each: "3", "carriage with a cow aboard". Null for a share of an amount ("half of your Block"). */
export function shareForEach({ of, bps }: Share): { readonly n: number; readonly each: string } | null {
  const { whole, each } = tallyRow(of);
  return whole === undefined && typeof each === "string" && bps % 10000 === 0 ? { n: bps / 10000, each } : null;
}

/** A count with what the cows add to each number it prints. */
export const withCows = (c: Count, w: Saying): Count => ({ ...c, n: c.n + w.cows, ...(c.plus === undefined ? {} : { plus: c.plus + w.cows }) });

/** The same for Heat and cards, where something has the cows add to them (language.ts `cowsGive`). */
export const cowsGive = (c: Count, w: Saying): Count => (w.place?.gives === true ? withCows(c, w) : c);

/** An act that is one number and nothing else, as it is said and as it is said again: "deal 4 damage", "deal 4". Null for any other. */
export function plain(a: Act | undefined, w: Saying): { readonly say: string; readonly short: string; readonly n: number } | null {
  if (a === undefined || !("n" in a) || typeof a.n !== "number" || ("per" in a && a.per !== undefined)) return null;
  const p = actRow(a.do).says(a as never, w, null);
  if (p.alone) return null;
  switch (a.do) {
    case "hit":
      return a.times === undefined && a.timesPer === undefined && a.doubles === undefined && a.equal === undefined && a.fells === undefined ? { say: p.clause, short: `deal ${a.to === "all" ? "them " : ""}${a.n + w.cows}`, n: a.n + w.cows } : null;
    case "block":
      return a.equal !== undefined ? null : { say: p.clause, short: `gain ${a.n + w.cows}`, n: a.n + w.cows };
    case "heat":
      return { say: p.clause, short: `generate ${cowsGive(a, w).n}`, n: cowsGive(a, w).n };
    default:
      return null;
  }
}

/** What an act does without the Heat or the Cinder it asks for: "deal 4" where the first thing said just before is the same with another number, else in full. */
export function without(then: readonly Act[], other: readonly Act[], w: Saying): string {
  const at = (a: Act | undefined): unknown => (a !== undefined && "to" in a ? a.to : undefined);
  const same = other.length === 1 && then[0]?.do === other[0]!.do && at(then[0]) === at(other[0]);
  return (same ? plain(other[0], w)?.short : undefined) ?? inner(other, w);
}

/**
 * A face's words: its acts' sentences, clauses beside each other joined with "and". "Nothing." for a face with no act.
 * `place`: where a Couple side's carriage stands, for its words there (words.ts `carWords`); a card's own face has none.
 */
export function faceWords(acts: readonly Act[], face: Face, t: TrainTuning = TRAIN_TUNING, place?: Place, ash: AshTuning = ASH_TUNING, cinders?: number): string {
  const at = face === "coupled" ? (place ?? null) : null;
  const out: string[] = [];
  let run: string[] = [];
  const flush = (): void => {
    if (run.length > 0) out.push(sentence(andList(run)));
    run = [];
  };
  for (const p of partsOf(acts, { face, t, ash, place: at, cows: at?.cows ?? 0, cinders })) {
    if (!p.alone) {
      run.push(p.clause);
      continue;
    }
    flush();
    out.push(...p.sentences.map(sentence));
  }
  flush();
  return out.length === 0 ? "Nothing." : out.join(" ");
}
