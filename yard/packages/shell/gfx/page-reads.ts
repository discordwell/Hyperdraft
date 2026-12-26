// Readings of one page's facts (facts.ts) that a browser pass or a client's test holds: a control lying under another, the map
// ahead, how tall a fight's figures stand.

import type { MapFacts } from "../src/page.ts";
import type { Box, ControlFact, FrameFacts } from "./facts.ts";

/** Where the figures of a composed fight screen stand: rows 430 to 880 of 1080 (tools/art/check/measure.py `BAND_ROWS`, `H`). */
export const FIGURE_BAND = { top: 430, bottom: 880, rows: 1080 } as const;

/** The least a fight's tallest figure stands, as a share of the screen's height: half the figure band. Under it the stage
 * reads as a screen of furniture. */
export const FIGURE_LEAST = (FIGURE_BAND.bottom - FIGURE_BAND.top) / FIGURE_BAND.rows / 2;

/** The stops and paths ahead of where the player stands: reached along the paths, or the whole map before the first. */
export function aheadOf(m: MapFacts): { readonly stops: readonly string[]; readonly paths: readonly (readonly [string, string])[] } {
  if (m.at === null) return { stops: m.stops.map((s) => s.id), paths: m.paths };
  const reached = new Set<string>();
  const todo = [m.at];
  while (todo.length > 0) {
    const from = todo.pop()!;
    for (const [a, b] of m.paths)
      if (a === from && !reached.has(b)) {
        reached.add(b);
        todo.push(b);
      }
  }
  return { stops: m.stops.map((s) => s.id).filter((id) => reached.has(id)), paths: m.paths.filter(([a]) => a === m.at || reached.has(a)) };
}

/** The roads of every way from where the player stands to the act's end that goes by the stop `id`, each way walked out by itself, "a>b": those on it before the stop, and those after it. */
export function waysThrough(m: MapFacts, id: string): { readonly there: readonly string[]; readonly on: readonly string[] } {
  const there = new Set<string>(), on = new Set<string>(), shut = (m.shut ?? []).map((r) => `${r.from}>${r.to}`);
  const walk = (way: readonly string[]): void => {
    const last = way.at(-1)!, to = m.paths.filter(([a, b]) => a === last && !shut.includes(`${a}>${b}`) && (a !== m.at || m.next === undefined || m.next.includes(b)));
    for (const [, b] of to) walk([...way, b]);
    if (to.length === 0 && way.includes(id)) way.slice(1).forEach((b, i) => (i < way.indexOf(id) ? there : on).add(`${way[i]}>${b}`));
  };
  for (const s of m.at === null ? m.stops.filter((x) => !m.paths.some(([, b]) => b === x.id)).map((x) => x.id) : [m.at]) walk([s]);
  return { there: [...there].sort(), on: [...on].sort() };
}

/** Sub-pixel slack for a box inside another. */
const SLACK = 0.5;

const inside = (a: Box, b: Box): boolean => a.x >= b.x - SLACK && a.y >= b.y - SLACK && a.x + a.w <= b.x + b.w + SLACK && a.y + a.h <= b.y + b.h + SLACK;
const same = (a: number, b: number): boolean => Math.abs(a - b) < 1;
/**
 * Two of a row of like controls, one laid over the next: the same size on the same line, with the same data attributes,
 * or both of one fan by name (`data-fan`: a fanned hand's cards, some played by a press and some picked up first).
 */
const fan = (a: ControlFact, b: ControlFact): boolean =>
  same(a.box.y, b.box.y) && same(a.box.w, b.box.w) && same(a.box.h, b.box.h) && ((a.attrs["fan"] !== undefined && a.attrs["fan"] === b.attrs["fan"]) || Object.keys(a.attrs).sort().join() === Object.keys(b.attrs).sort().join());
const takesPress = (c: ControlFact): boolean => c.kind !== "focusable" && c.shown && !c.inert && c.box.w >= 1 && c.box.h >= 1;
const nameOf = (c: ControlFact): string => (c.text !== "" ? c.text : (c.aria ?? c.id)).replace(/\s+/g, " ").slice(0, 40);
const at = (b: Box): string => `${Math.round(b.x)},${Math.round(b.y)} to ${Math.round(b.x + b.w)},${Math.round(b.y + b.h)}`;

/**
 * Each control that takes a press and has a point under another control, on a page with nothing laid over it: a press
 * there lands on the other one. A control drawn inside the one it stands on, a fan's next card and the hand's veil
 * during a choice are meant to lie so.
 */
export function covered(f: FrameFacts): readonly { readonly control: string; readonly message: string }[] {
  if (f.page.over !== null) return [];
  const byIndex = new Map(f.controls.map((c) => [c.i, c]));
  const out: { control: string; message: string }[] = [];
  for (const c of f.controls) {
    if (!takesPress(c)) continue;
    const over = new Map<number, ControlFact>();
    for (const h of c.coveredBy) {
      if (h.control === null || h.control === c.i || h.veil) continue;
      const o = byIndex.get(h.control);
      if (o === undefined || !o.shown || inside(o.box, c.box) || fan(c, o)) continue;
      over.set(o.i, o);
    }
    for (const o of over.values()) out.push({ control: c.id, message: `"${nameOf(c)}" (${at(c.box)}) is partly under "${nameOf(o)}" (${at(o.box)}): a press there lands on it` });
  }
  return out;
}
