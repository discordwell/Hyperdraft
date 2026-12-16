// Words at rest on every screen that is not a fight (DESIGN 7.4: advisory there; L60, the owner 2026-12-03: "It
// doesn't need to say 'The CASE' in capital letters."). A census: each page over its screen's budget (its client's: the
// first game's RUN_TARGETS, an invented target; a shell game's `facts().budget`) is listed, and nothing else is done
// with the list.

import type { Check } from "../types.ts";
import { GRID_NAMES, noFacts, openFacts } from "./facts.ts";
import { otherProblems } from "./words.ts";

const check: Check = {
  id: "screen.words-at-rest",
  rows: ["L60"],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a list of words at rest" },
  // Not F5: the words lane makes no frames, and the join and the integration read the screens at one head.
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  target: "screen.words-at-rest-other",
  plants: ["screen.words-board", "screen.v2-words-page"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const entries: { path: string }[] = [];
    for (const page of got.set.pages()) for (const p of otherProblems(page.facts)) entries.push({ path: `${page.at}: ${p.slice(0, 160)}` });
    // An advisory check lists and blocks nothing; it is not `pass` while its list has entries, so a plant shows.
    return {
      check: check.id,
      state: entries.length === 0 ? "pass" : "fail",
      examined: got.set.count,
      stamp: ctx.stamp,
      entries,
      evidence: `${got.set.count} pages, ${got.set.build}; ${entries.length} over their screen's budget (advisory: a list, it blocks nothing)${got.set.missing.length > 0 ? `; ${got.set.missing.length} pages missing` : ""}`,
    };
  },
};

export default check;
