// The intro is pictured (BRIEF 5.24, the owner: "Give me an actual intro, a little bit of story (or maybe not story), or
// a couple of screens for cutscenes"; two messages before, he had called a text intro fine, and this is the wish behind
// that). Read from the frame facts of the run's introduction (frames tagged `intro`, and `intro-page:<n>` for its later
// pages, which the shell records for a game whose intro has them: packages/shell/src/hooks/hooks.ts `withIntroPages`):
//
// - **Two pages or more**: the intro the game declares (packages/shell/src/game.ts `Intro.pages`) has at least two, and
//   a frame of each was recorded.
// - **Each pictured**: every page draws a picture of the game's own (its art key, and the art table holds that picture:
//   a stand-in drawn in code is no picture).
//
// Its words are counted per page and printed; the owner gave no number for them. Whether the intro says who the player
// is and what he is doing is `screen.intro-read`, by two readers.

import type { Check, Fault, Verdict } from "../types.ts";
import type { Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

/** The intro as a page's facts record it; a file recorded before pictured intros holds who and doing alone. */
type Declared = { readonly page?: number; readonly pages?: number; readonly picture?: string | null; readonly pictured?: boolean };

const TAG = "intro";

/** The intro a page of the run's introduction declares, or null on any other page. */
function introOf(page: Page): Declared | null {
  if (!page.frame.tags.includes(TAG)) return null;
  const g = (page.facts as { readonly game?: { readonly intro?: Declared } | null }).game;
  return g?.intro ?? null;
}

/** The words a page of the intro draws: its text runs inside the intro's region. */
function introWords(page: Page): number {
  if (!isV2(page.facts)) return 0;
  return page.facts.text.filter((t) => t.regions.includes("intro")).reduce((n, t) => n + t.tokens.length, 0);
}

/** What the recorded intro pages fail: fewer than two, one not recorded, one with no picture of the game's own. */
export function introFaults(pages: readonly Page[]): { readonly faults: Fault[]; readonly said: string[] } {
  const faults: Fault[] = [];
  const intro = pages.map((p) => ({ p, d: introOf(p) })).filter((x): x is { p: Page; d: Declared } => x.d !== null);
  if (intro.length === 0)
    return {
      faults: [{ code: "screen.no-intro", path: "frames", message: "no recorded frame is the run's introduction: a run opens with two or more pictured pages", row: null, fix: "give the client's intro its pages (Intro.pages: a picture and a line or two each) and script a frame tagged intro" }],
      said: [],
    };
  const total = Math.max(...intro.map((x) => x.d.pages ?? 1));
  if (total < 2) faults.push({ code: "screen.intro-one-page", path: intro[0]!.p.at, message: `the intro is ${total} page${intro.some((x) => x.d.picture) ? "" : " of words with no picture"}: the owner asked for a couple of pictured screens`, row: null, fix: "write the intro as two or three pages, each a picture of the game's own with a line or two under it (Intro.pages)" });
  const seen = new Set(intro.map((x) => x.d.page ?? 1));
  for (let n = 1; n <= total; n++) if (!seen.has(n)) faults.push({ code: "screen.intro-page-unrecorded", path: "frames", message: `page ${n} of the intro's ${total} has no recorded frame`, row: null, fix: "record a frame of every page of the intro (the shell does, from the game's frame tagged intro)" });
  const words = new Map<number, number>();
  for (const { p, d } of intro) {
    const n = d.page ?? 1;
    words.set(n, Math.max(words.get(n) ?? 0, introWords(p)));
    if (d.picture === undefined || d.picture === null) faults.push(pageFault("screen.intro-unpictured", p, `page ${n} of the intro draws no picture`, null, "give every page of the intro a picture of the game's own"));
    else if (d.pictured !== true) faults.push(pageFault("screen.intro-stand-in", p, `page ${n} of the intro draws the stand-in for ${d.picture}, not a picture of the game's own`, null, "paint the intro's pictures and wire them in the art table"));
  }
  const said = [`the intro: ${total} page${total === 1 ? "" : "s"}, ${seen.size} recorded; words a page ${[...words].sort((a, b) => a[0] - b[0]).map(([n, w]) => `${n}: ${w}`).join(", ")}`];
  return { faults, said };
}

const check: Check = {
  id: "screen.intro-pictured",
  rows: ["B5.24-intro-pictured"],
  gameRows: true,
  level: "data",
  cls: "gate",
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.intro-text-only", "screen.intro-stand-in"],
  needs:
    "the client's intro gives two or three pages (`Intro.pages`, `yard/packages/shell/src/game.ts`), each a picture of the game's own wired in its art table, with a line or two; the graphics loop records a frame of each page from the game's frame tagged `intro`.",
  reads: ["facts"],
  least: () => 1,
  async run(_game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const pages = [...got.set.pages()];
    const { faults, said } = introFaults(pages);
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: pages.filter((p) => introOf(p) !== null).length };
  },
};

export default check;
