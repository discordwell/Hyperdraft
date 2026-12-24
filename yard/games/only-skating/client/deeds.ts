// What a card does that is no trick, no Block and no card drawn, as signs: for the small face of one that would have its
// strip empty beside its cost, and look as if it only took ("Put Money on It"; the owner, 2026-12-23: an icon and a number for what
// a card does). Before the colon stands what it waits for, or what it counts, after it what comes of it: a hit, then six at
// him. Every picture is one the page has for the same thing, and what has no figure of its own is the picture alone. Read
// off the data its words are written from (mechanics/line/glance.ts `deeds`).

import type { CardMark } from "../../../packages/shell/src/game.ts";
import type { ActKey, Clause, CountKey, Do, Moment, StandKey } from "../mechanics/types.ts";
import type { GlyphName } from "./shape.tsx";
import { kindGlyph } from "./shape.tsx";

const sign = (glyph: string, text?: string): CardMark => (text === undefined ? { glyph } : { glyph, text });
/** Something she has less of: a minus before it, as before what a card takes. */
const less = (glyph: string): readonly CardMark[] => [{ text: "\u2212" }, sign(glyph)];

/** When a Style does what it does. A turn of hers is the clock. */
const WHEN: Readonly<Partial<Record<Moment, readonly CardMark[]>>> = {
  turn: [sign("turns")], hit: [sign("hit")], ride: [sign("ride")], land: [sign("land")], seven20: [sign("land")], fell: [sign("falls")], wipeOut: [sign("wipeout")], shuffle: [sign("deck")],
  third: [sign("trick", "3")], blockGained: [sign("guard")], hurt: less("health"), gripSpent: less("grip"), paid: less("gold"), shed: less("otherkind"),
};
/** What a card counts as it is played, and what a standing one multiplies by: one of these, so much. */
const EACH: Readonly<Partial<Record<CountKey, GlyphName>>> = { onBar: "otherkind", kinds: "otherkind" };
const STANDS: Readonly<Partial<Record<StandKey, GlyphName>>> = { pastTwo: "spin", flipTimes: "flip", gripTimes: "grip", freeGrind: "grind", blockPoints: "guard" };
/** A count that is the very thing its moment is about: the figure is for each of it. */
const OF_IT: Readonly<Partial<Record<Moment, CountKey>>> = { hurt: "lost", paid: "spent" };

/** One thing done, `n` of it, or null where there is no telling how much. */
const DOES: Readonly<Partial<Record<ActKey | StandKey, (n: number | null, d: Do) => readonly CardMark[]>>> = {
  draw: some("draw"), energy: some("energy"), block: some("guard"), grip: some("grip"), coin: some("gold"), strike: some("strikes"), drain: some("strikes"), nick: some("strikes"), spray: some("strikes"),
  points: (n) => [n === null ? sign("line") : { text: `+${n}` }],
  mult: times, pastTwo: times, flipTimes: times, gripTimes: times, styleTimes: times,
  put: (n, d) => Array.from({ length: n ?? 1 }, () => sign(kindGlyph(d.kind!))),
  fill: () => [sign("otherkind")], double: () => [sign("otherkind", "\u00d72")], stays: () => [sign("spin")],
  again: () => [sign("trick", "\u00d72")], twice: () => [sign("trick", "\u00d72")],
  lap: (n) => [n !== null && n > 1 ? sign("ride", `\u00d7${n}`) : sign("ride")],
  land: () => [sign("land")], halve: () => [sign("hit", "\u00f72")], hang: () => [sign("spares")], add: () => [sign("inhand", "1")],
  freeGrind: () => [sign("energy", "0")], blockPoints: () => [sign("line")],
};
function some(glyph: string) { return (n: number | null): readonly CardMark[] => [n === null ? sign(glyph) : sign(glyph, String(n))]; }
function times(n: number | null): readonly CardMark[] { return [sign("times", `+${n ?? 1}`)]; }

/** What these clauses do, as signs: when, then what, a pair of rows a clause. */
export function deedMarks(clauses: readonly Clause[]): readonly (readonly CardMark[])[] {
  return clauses.flatMap((c) => {
    const said = new Set<string | undefined>(), does: CardMark[] = [], per = c.do.find((d) => d.per !== undefined)?.per, stands = c.do.find((d) => STANDS[d.act as StandKey] !== undefined);
    for (const d of c.do) {
      const told = d.per === undefined || d.per === OF_IT[c.on] || (c.on === "play" && EACH[d.per] !== undefined) || d.every !== undefined;
      const marks = DOES[d.act]?.(told ? d.n : null, d) ?? [];
      // The same thing twice, a figure and so much more for each of something: the figure.
      if (marks[0]?.glyph !== undefined && said.has(marks[0].glyph)) continue;
      if (d.act !== "put") said.add(marks[0]?.glyph);
      does.push(...marks);
    }
    const every = c.do.find((d) => d.every !== undefined)?.every;
    const when = c.next === true ? [sign("turns")] : c.on !== "play" ? (WHEN[c.on] ?? (stands === undefined ? [] : [sign(STANDS[stands.act as StandKey]!)])) : every !== undefined ? [sign("gold", String(every))] : per !== undefined && EACH[per] !== undefined ? [sign(EACH[per])] : [];
    if (does.length === 0) return [];
    return when.length === 0 ? [does] : [[...when, { text: ":" }], does];
  });
}
