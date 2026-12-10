// Words too small to read (the HD check, 2026-12-09: a page with every word at 5 px passed every screen check, and every
// trusted model reader called it readable). On every recorded frame at every size of the grid, the smallest text a
// page draws, in window pixels as drawn (the computed size times every scale around it), is at least the floor for
// that size: `screen.text-floor` in targets.ts, the smallest the first game's pages and the fixture's own pages show.
// The floor moves only on a measured page: a game whose accepted screen draws smaller words lowers it there, with the
// page named in its note; nothing here holds a number of its own.
//
// What it reads: each text run with a letter or a digit in it that the walker found drawn. A tooltip counts only when
// the frame shows it. Words drawn inside a canvas, a picture or an SVG's own drawing are not text runs: those stay with
// the readers (`screen.first-look` asks whether a page reads at a glance).

import { LIMITS } from "../../targets.ts";
import type { Check, Fault } from "../types.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { screenOf } from "./screen.ts";

/** The floor at a size of the grid, by its name ("1024x768"), or null off the grid. */
export function floorAt(size: string): number | null {
  const i = GRID_NAMES.indexOf(size);
  const v = LIMITS["screen.text-floor"].value;
  return i < 0 ? null : (v[i] ?? null);
}

/** The smallest text a page draws, and its words; null with no words drawn. */
export function smallest(f: FrameFacts): { readonly px: number; readonly text: string } | null {
  let best: { px: number; text: string } | null = null;
  for (const t of screenOf(f).text) {
    if (!(t.font > 0) || !/[\p{L}\p{N}]/u.test(t.text)) continue;
    if (best === null || t.font < best.px) best = { px: t.font, text: t.text };
  }
  return best;
}

const check: Check = {
  id: "screen.text-size",
  rows: ["L100"],
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.text-tiny"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    const least = new Map<string, number>();
    for (const page of got.set.pages()) {
      const s = smallest(page.facts);
      const floor = floorAt(page.size);
      if (s === null || floor === null) continue;
      least.set(page.size, Math.min(least.get(page.size) ?? Infinity, s.px));
      if (s.px < floor) faults.push(pageFault("screen.text-small", page, `the smallest words drawn are ${s.px} px ("${s.text.replace(/\s+/g, " ").slice(0, 30)}"), under the floor of ${floor} px at ${page.size}`, "L100", "draw the words larger at this size, or scale the design box less far down"));
    }
    const said = [`the smallest text by size: ${GRID_NAMES.map((n) => `${n} ${least.get(n) ?? "none"} px (floor ${floorAt(n)})`).join(", ")}`];
    return gateVerdict(check.id, ctx, got.set, faults, said);
  },
};

export default check;
