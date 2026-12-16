// Words too faint against what is behind them (the HE builder's own first intro panel drew dark words on a dark panel,
// 2026-12-09: no check said so, and three of four model readers still read it). On every recorded frame at every size
// of the grid, the faintest drawn text run, its colour against the paint around its letters in the page's photograph
// (the facts step reads each run's `contrast`, the WCAG ratio, off the same photograph as the rest: the first game's
// walker and the shell's), is at least `screen.contrast-floor` (targets.ts), the faintest the first game's pages and
// the fixture's own pages show, less a margin. The floor moves only on a measured page, as its note says.
//
// What it does not read, and leaves with the readers: words drawn inside a canvas or a picture, an SVG's own drawing,
// a run whose colour is not opaque, and a run too small or too covered to sample. Each is counted as not measured. A
// faint run that the facts step found drawn under a layer that is not its own (`textCovered`, cover.ts `wordsUnder`)
// is named apart and not held to the floor: its contrast is the layer's against itself. No check reads words under a
// layer that takes no pointer. The words of a disabled control (`off`) are not held to it: a control that cannot be
// pressed is drawn faded to say so (ask T7-undo-look), and WCAG 2.2 (1.4.3) holds an inactive control's words to no
// contrast.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault } from "../types.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { screenOf } from "./screen.ts";

/** The runs the facts step found drawn under a layer that is not theirs, by their place in the page's text. */
export const underLayer = (f: FrameFacts): ReadonlyMap<number, string> => new Map(((f as FrameFacts & { readonly textCovered?: readonly { readonly i: number; readonly by: string }[] }).textCovered ?? []).map((c) => [c.i, c.by]));

/** The faintest drawn text a page shows, and its words; null with no run measured. Runs under a layer are left out. */
export function faintest(f: FrameFacts): { readonly ratio: number; readonly text: string } | null {
  let best: { ratio: number; text: string } | null = null;
  const under = underLayer(f);
  for (const [i, t] of screenOf(f).text.entries()) {
    if (under.has(i) || (t as { readonly off?: true }).off === true || !/[\p{L}\p{N}]/u.test(t.text) || t.contrast === null || !(t.contrast > 0)) continue;
    if (best === null || t.contrast < best.ratio) best = { ratio: t.contrast, text: t.text };
  }
  return best;
}

/** How many runs with a letter or a digit the facts did not measure the contrast of. */
export const unmeasured = (f: FrameFacts): number => screenOf(f).text.filter((t) => /[\p{L}\p{N}]/u.test(t.text) && t.contrast === null).length;

const check: Check = {
  id: "screen.text-contrast",
  rows: ["L100"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "faint words; they read" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.text-faint"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const floor = LIMITS["screen.contrast-floor"].value;
    const faults: Fault[] = [];
    let least: { ratio: number; text: string; at: string } | null = null;
    let runs = 0;
    let unread = 0;
    const covered: string[] = [];
    for (const page of got.set.pages()) {
      unread += unmeasured(page.facts);
      const text = screenOf(page.facts).text;
      for (const [i, by] of underLayer(page.facts)) covered.push(`"${(text[i]?.text ?? "").replace(/\s+/g, " ").slice(0, 20)}" under ${by} (${page.at})`);
      runs += screenOf(page.facts).text.length;
      const f = faintest(page.facts);
      if (f === null) continue;
      if (least === null || f.ratio < least.ratio) least = { ...f, at: page.at };
      if (f.ratio < floor) faults.push(pageFault("screen.text-faint", page, `the faintest words drawn ("${f.text.replace(/\s+/g, " ").slice(0, 30)}") stand at ${f.ratio}:1 against what is behind them, under the floor of ${floor}:1`, "L100", "draw the words in a colour that stands off their ground: a light ink on a dark panel, a dark ink on a light one"));
    }
    const said = [
      `the faintest text ${least === null ? "none measured" : `${least.ratio}:1 ("${least.text.replace(/\s+/g, " ").slice(0, 24)}", ${least.at})`} against a floor of ${floor}:1; ${unread} of ${runs} runs not measured (a colour not opaque, too small or covered to sample: the readers judge those, and words inside a canvas or a picture)`,
      ...(covered.length === 0 ? [] : [`${covered.length} faint runs drawn under a layer, not held to the floor: ${covered.slice(0, 3).join("; ")}${covered.length > 3 ? "; ..." : ""}`]),
    ];
    return gateVerdict(check.id, ctx, got.set, faults, said);
  },
};

export default check;
