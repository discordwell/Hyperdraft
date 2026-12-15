// A control under another control (L140, the owner 2026-12-06: "The side button to move on sometimes was clipped.";
// the X5 check, 2026-12-08: a scratch game's choice buttons ran under UNDO, and every check passed it). On every
// recorded frame at every size of the grid, on a page with nothing laid over it, no control that takes a press (a
// button, a link, a field) has a point under another control: a press there would land on the other one. Read from
// frame facts (`coveredBy`, each control's middle and four points near its corners), never a live page.
//
// What it does not count: a page under a panel or a drawer (covered on purpose); a picture with a hover label under
// another (figures waiting at the stage's edge: framing); a control drawn inside the one it stands on (its own part, as
// the facts tell it by its box: a label inside a button); a row of like controls each laid over the next (a fan: the
// same size on the same line, with the same data attributes); the hand's veil during a choice.
//
// Advisory until a first game passes it. The stub and the bench (the shell's proofs) pass it on every page. The first
// game's own client fails it on 371 of its 1,750 pages (build 59a6c843b34f, 2026-12-08): at 1024 by 768 a hand card
// stands under the next card's spend bar, and the passage's NEXT PAGE stands over the wall map's button. A gate no
// game passes would hold every game to the first game's layout debt; it becomes the slice stage's gate when the first
// game passes it, or is ported onto the shell.

import type { Box, ControlFact } from "./screen.ts";
import type { Check } from "../types.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, noFacts, openFacts } from "./facts.ts";
import { screenOf } from "./screen.ts";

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

/** Each control that takes a press and has a point under another control, on one page at rest. */
export function covered(f: FrameFacts): readonly { readonly control: string; readonly message: string }[] {
  const s = screenOf(f);
  if (s.over) return [];
  const byIndex = new Map(s.controls.map((c) => [c.i, c]));
  const out: { control: string; message: string }[] = [];
  for (const c of s.controls) {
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

const check: Check = {
  id: "screen.covered",
  rows: ["L140"],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a list of layers over cards" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.v2-control-covered"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const entries: { path: string }[] = [];
    for (const page of got.set.pages()) for (const x of covered(page.facts)) entries.push({ path: `${page.at}: ${x.message}` });
    // An advisory check lists and blocks nothing; it is not `pass` while its list has entries, so its plant shows.
    const pages = new Set(entries.map((e) => e.path.slice(0, e.path.indexOf(": ")))).size;
    return {
      check: check.id,
      state: entries.length === 0 ? "pass" : "fail",
      examined: got.set.count,
      stamp: ctx.stamp,
      entries,
      evidence: `${got.set.count} pages, ${got.set.build}; ${entries.length === 0 ? "no control under another" : `${entries.length} controls under another on ${pages} pages`} (advisory: a list, it blocks nothing)${got.set.missing.length > 0 ? `; ${got.set.missing.length} pages missing` : ""}`,
    };
  },
};

export default check;
