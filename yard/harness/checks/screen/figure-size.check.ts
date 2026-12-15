// A fight's figures drawn at a size a player reads (HP's check, 2026-12-10, "Still not held": a frame's window shrunk to
// 40% of the box drew the stage's figures a few pixels tall while every word, card and control still fit, and only the
// rest of the page's faults stopped it). The art check reads a composed fight screen by its figure band, the rows where
// figures stand: rows 430 to 880 of a 1080-row screen (tools/art/check/measure.py `BAND_ROWS`), five twelfths of its
// height. A stage whose tallest figure stands under half that band reads as a screen of furniture, not of a fight.
//
// Read from the frame facts of every fight page at rest at every size of the grid (the stage's own probe, recorded by
// the walker: each figure's drawn height in window pixels): the tallest figure the stage draws, as opaque as half or
// more, stands at least `FIGURE_LEAST` of the screen's drawn height. A page drawn before the walker read the stage, or
// with no stage, is not read; a game whose fights are all unread is blind, never passed.

import type { Check, Fault, Verdict } from "../types.ts";
import type { FrameFactsV2, Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

const ROW = "L57-figure-size";

/** The art check's figure band (tools/art/check/measure.py `BAND_ROWS`, `H`): the rows a composed screen's figures stand in. */
export const FIGURE_BAND = { top: 430, bottom: 880, rows: 1080 } as const;

/** The least a fight's tallest figure stands, as a share of the screen's height: half the figure band. */
export const FIGURE_LEAST = (FIGURE_BAND.bottom - FIGURE_BAND.top) / FIGURE_BAND.rows / 2;

/** The screen's drawn height on a page: the app's box as the window shows it, else the window. */
const screenH = (f: FrameFactsV2): number => (f.page.app === null ? f.page.window.h : f.page.app.h * f.page.app.k);

/** The tallest figure a fight page at rest draws, as a share of its screen's height, or null where none is read. */
export function tallestShare(f: FrameFactsV2): { readonly id: string; readonly h: number; readonly share: number } | null {
  if (f.page.kind !== "fight" || f.page.over !== null) return null;
  const drawn = (f.stage?.figures ?? []).filter((x) => x.alpha >= 0.5 && x.h > 0);
  if (drawn.length === 0) return null;
  const top = drawn.reduce((a, b) => (b.h > a.h ? b : a));
  return { id: top.id, h: top.h, share: top.h / screenH(f) };
}

/** What one page fails: a fight whose figures all stand under half the figure band. */
export function figureFaults(page: Page): Fault[] {
  const f = page.facts;
  if (!isV2(f)) return [];
  const t = tallestShare(f);
  if (t === null || t.share >= FIGURE_LEAST) return [];
  const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
  return [pageFault("screen.figures-small", page, `the tallest figure on the stage (${t.id}) stands ${Math.round(t.h)} px, ${pct(t.share)} of the screen's height, under ${pct(FIGURE_LEAST)}: half the figure band a composed screen is read by`, ROW, "give the stage the room its figures need at every size: a window or a band that leaves the stage too little height shrinks every figure; stand the figures at least half the figure band tall")];
}

const check: Check = {
  id: "screen.figure-size",
  rows: [ROW],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "figures drawn small; the fight reads" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.figures-shrunk"],
  needs:
    "a game drawn by the shell records its fight pages with the stage drawn (`pnpm gfx --game <id>`: the walker reads the stage's figures from `__yard.stage()`); the stage's rect and each figure's height are the client's (`Views.stage`, `StageScene.rect`, `StageFigure.height`; the client template's `table.tsx layoutOf`).",
  reads: ["facts"],
  least: () => 1,
  async run(_game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let read = 0;
    let least: number | null = null;
    for (const page of got.set.pages()) {
      const f = page.facts;
      if (!isV2(f)) continue;
      const t = tallestShare(f);
      if (t === null) continue;
      read++;
      least = least === null ? t.share : Math.min(least, t.share);
      faults.push(...figureFaults(page));
    }
    const said = read === 0 ? ["no fight page at rest records its stage's figures: run pnpm gfx --game <id> with the walker that reads them"] : [`${read} fight pages read; the least tallest figure stands ${Math.round((least ?? 0) * 1000) / 10}% of its screen's height (the line ${Math.round(FIGURE_LEAST * 1000) / 10}%)`];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: read };
  },
};

export default check;
