// The intro is pictured (BRIEF 5.24, the owner: "Give me an actual intro, a little bit of story (or maybe not story), or
// a couple of screens for cutscenes"; two messages before, he had called a text intro fine, and this is the wish behind
// that). Read from the frame facts of the run's introduction (frames tagged `intro`, page.ts INTRO_TAG):
//
// - **Screens, two or more**: the intro the game declares is an introduction of screens (game.ts `Intro.screens`, each
//   a picture and a line or two), not one page of words, and it has at least two.
//
// That each screen is recorded, drawn whole, and drawn over the game's own picture rather than its stand-in is
// `screen.intro-read`'s, which reads the same frames (HM, 2026-12-10). Its words are counted per screen and printed; the
// owner gave no number for them.

import type { Check, Fault, Verdict } from "../types.ts";
import type { Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { introFactsOf } from "../../readers/intro.ts";

const TAG = "intro";

/** What the recorded intro pages fail: no intro, or an intro of fewer than two screens. */
export function introFaults(pages: readonly Page[]): { readonly faults: Fault[]; readonly said: string[] } {
  const intro = pages.filter((p) => p.frame.tags.includes(TAG) && introFactsOf(p.facts) !== null);
  if (intro.length === 0)
    return {
      faults: [{ code: "screen.no-intro", path: "frames", message: "no recorded frame is the run's introduction: a run opens on two or more pictured screens", row: null, fix: "give the client's intro its screens (Intro.screens: a picture and a line or two each) and script a frame of each, tagged intro and intro-screen:<n>" }],
      said: [],
    };
  const screens = introFactsOf(intro[0]!.facts)!.screens;
  const faults: Fault[] = [];
  const fix = "write the intro as two or three screens (Intro.screens), each a picture of the game's own with a line or two under it";
  if (screens === undefined) faults.push(pageFault("screen.intro-words-only", intro[0]!, "the intro is one page of words with no picture: the owner asked for a couple of pictured screens", null, fix));
  else if (screens.length < 2) faults.push(pageFault("screen.intro-one-screen", intro[0]!, `the intro is ${screens.length} screen: the owner asked for a couple`, null, fix));
  const words = (screens ?? []).map((s, i) => `${i + 1}: ${s.lines.reduce((n, l) => n + l.text.split(/\s+/).filter(Boolean).length, 0)}`);
  return { faults, said: [screens === undefined ? "the intro: one page of words" : `the intro: ${screens.length} screens; words a screen ${words.join(", ")}`] };
}

const check: Check = {
  id: "screen.intro-pictured",
  rows: ["B5.24-intro-pictured"],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "an intro of words; the run starts" },
  stages: ["T7", "G4", "J1", "F1", "F6"],
  plants: ["screen.intro-text-only"],
  needs:
    "the client's intro is two or three screens (`Intro.screens`, `yard/packages/shell/src/game.ts` `IntroScreen`: a picture's art key and a line or two each), with a frame of each scripted in the client's facts, tagged `intro` and `intro-screen:<n>`; `screen.intro-read` holds each drawn whole over the game's own picture.",
  reads: ["facts"],
  least: () => 1,
  async run(_game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const pages = [...got.set.pages()];
    const { faults, said } = introFaults(pages);
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: pages.filter((p) => p.frame.tags.includes(TAG) && introFactsOf(p.facts) !== null).length };
  },
};

export default check;
