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
//
// On a game the shell draws it reads too the frames drawn with Names on, one of each kind of page at each size
// (loops/facts.ts `namesFrames`; the rest of ask T7-names-card-size, the second game's slice, 2026-12-10: a glyph's name
// on a card face was drawn at 6.82 px, under the floor of 8, and the gate read only frames drawn with Names off). No
// other check reads them: Names on adds words a player asked for, so no budget of words at rest counts them.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault } from "../types.ts";
import type { FrameFacts, Page } from "./facts.ts";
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
  holds: { stage: false, why: "small words; they read" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.text-tiny", "screen.names-tiny"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    const least = new Map<string, number>();
    const leastNamed = new Map<string, number>();
    const read = (pages: Iterable<Page>, named: boolean): number => {
      let n = 0;
      for (const page of pages) {
        n++;
        const s = smallest(page.facts);
        const floor = floorAt(page.size);
        if (s === null || floor === null) continue;
        const by = named ? leastNamed : least;
        by.set(page.size, Math.min(by.get(page.size) ?? Infinity, s.px));
        if (s.px < floor) faults.push(pageFault("screen.text-small", page, `the smallest words drawn${named ? " with Names on" : ""} are ${s.px} px ("${s.text.replace(/\s+/g, " ").slice(0, 30)}"), under the floor of ${floor} px at ${page.size}`, "L100", named ? "draw each name at least at the floor: a name on a card face or under a glyph keeps the floor when the words around it shrink" : "draw the words larger at this size, or scale the design box less far down"));
      }
      return n;
    };
    read(got.set.pages(), false);
    const named = read(got.set.namesPages(), true);
    // A shell game's facts hold its frames drawn with Names on; an index written before they were recorded has none.
    if (got.set.index.version === 2 && got.set.index.names === undefined)
      faults.push({ code: "facts.no-names", path: got.set.dir, message: "the facts hold no frame drawn with Names on, so no name drawn with a glyph is held to the floor", row: "L100", fix: `run \`pnpm gfx --game ${ctx.gameId}\` (its facts step records one frame of each kind of page with Names on)` });
    const said = [
      `the smallest text by size: ${GRID_NAMES.map((n) => `${n} ${least.get(n) ?? "none"} px (floor ${floorAt(n)})`).join(", ")}`,
      ...(got.set.index.names === undefined ? [] : [`with Names on (${named} pages): ${GRID_NAMES.map((n) => `${n} ${leastNamed.get(n) ?? "none"} px`).join(", ")}`]),
    ];
    return gateVerdict(check.id, ctx, got.set, faults, said);
  },
};

export default check;
