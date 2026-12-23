// Readings of one page's facts (facts.ts) that a browser pass or a client's test holds: dress that passes for a
// control, a control lying under another, the words of a fight at rest, the map ahead, how tall a fight's figures stand.

import { TARGETS } from "../../../harness/targets.ts";
import type { MapFacts } from "../src/page.ts";
import { CAPTION_WORDS } from "../src/page.ts";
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

/** The fight's words at rest, the owner's count (harness/targets.ts). */
export function fightBudget(): number {
  const v = TARGETS["screen.words-at-rest-fight"].value;
  if (typeof v !== "number") throw new Error("targets.ts screen.words-at-rest-fight has no number");
  return v;
}

/** The fight screen's words at rest: the screen's and the cards'. */
export const fightWords = (f: FrameFacts): readonly string[] => f.text.filter((r) => r.kind === "screen" || r.kind === "cards").flatMap((r) => r.tokens);

/**
 * What a page's dress, captions and fight controls break. A game dresses its pages as loudly as it likes, and:
 *
 * - no dress part (`data-dress`) is a control, holds one or passes for one;
 * - a dress part's words count toward the words at rest;
 * - a line said over the stage (`data-caption`) covers no intent, status, plate, card or control, and is short;
 * - on a fight at rest, a control that moves the fight on says so in words of its own.
 */
export function dressProblems(f: FrameFacts): readonly { readonly code: string; readonly message: string }[] {
  const out: { code: string; message: string }[] = [];
  const name = (part: string, words: string) => `the dress ${part}${words === "" ? "" : ` "${words.slice(0, 40)}"`}`;
  for (const d of f.dress ?? []) {
    if (!d.shown) continue;
    if (d.pressable.length > 0) out.push({ code: "screen.dress-pressable", message: `${name(d.part, d.words)} would pass for something to press: ${d.pressable.join("; ")}` });
    const skipped = d.kinds.filter((k) => k !== "screen");
    if (skipped.length > 0) out.push({ code: "screen.dress-uncounted", message: `${name(d.part, d.words)} files its words as ${skipped.join(", ")}, which the words at rest do not count` });
  }
  if (f.page.over === null)
    for (const c of f.captions ?? []) {
      if (c.over.length > 0) out.push({ code: "screen.caption-over", message: `the line "${c.words.slice(0, 40)}" said over the stage covers ${c.over.join(", ")}` });
      if (c.tokens > CAPTION_WORDS) out.push({ code: "screen.caption-long", message: `the line "${c.words.slice(0, 40)}" said over the stage holds ${c.tokens} words, over ${CAPTION_WORDS}` });
    }
  if (f.page.kind === "fight" && f.page.over === null)
    for (const c of f.controls) {
      if (c.moveOn === null || c.disabled || c.ariaDisabled || c.inert || !c.shown || !c.rendered || c.box.w < 1) continue;
      if (!/\p{L}/u.test(c.said ?? c.text)) out.push({ code: "screen.unsaid-control", message: `the control ${c.id} moves the fight on and shows no words of its own: its meaning is left to its picture` });
    }
  return out;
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
