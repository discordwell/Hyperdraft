// Words at rest on the fight screen (DESIGN 7.4; L108, the owner 2026-12-06: "the battle screens did follow my
// instructions well"; L74: "I want the combat to be visual."). On every recorded fight frame at every size of the
// grid, the screen's and the cards' words at rest are at most the target's count, the count on the screen the owner
// accepted, with no block of words and no turn number. Read from frame facts. Where the game's own cards say themselves
// in more words than a card holds (`content.card-words`, held from T4), a fault names that check: the page cannot be
// mended past the content.

import type { Check, Fault } from "../types.ts";
import { TARGETS } from "../../targets.ts";
import { cardWords } from "../content/card-words.check.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { counterAgrees, fightBudget, fightProblems, fightWords, isFight } from "./words.ts";

const check: Check = {
  id: "screen.words-at-rest-fight",
  rows: ["L108", "L74"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "too many words at rest" },
  // Not F5: the words lane makes no frames, and the join and the integration read the screens at one head.
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  target: "screen.words-at-rest-fight",
  plants: ["screen.words-wall", "screen.v2-words-wall"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const budget = fightBudget();
    const line = TARGETS["cards.words"].value;
    const long = game.content === undefined ? [] : [...new Set((await cardWords(game)).filter((r) => r.words > line).map((r) => r.card))];
    const fix =
      long.length === 0
        ? "put the words behind a hover or turn them into a glyph and a number"
        : `the content's first: ${long.length} of the game's cards say themselves in more than the ${line} words a card holds (${long.slice(0, 3).map((c) => game.content.cards[c as keyof typeof game.content.cards]?.name ?? c).join(", ")}), which content.card-words holds from T4; shorten them, then put the screen's own words behind a hover or turn them into a glyph and a number`;
    const faults: Fault[] = [];
    const drift = counterAgrees();
    if (drift !== null) faults.push({ code: "screen.words-budget-drift", path: "packages/client/src/shared/hooks/words.ts", message: drift, row: "L108", fix: "read the budget from harness/targets.ts in one place" });
    let fights = 0;
    let most = 0;
    for (const page of got.set.pages()) {
      if (!isFight(page.facts)) continue;
      fights++;
      for (const p of fightProblems(page.facts, budget)) faults.push(pageFault("screen.words-at-rest", page, p, "L108", fix));
      most = Math.max(most, fightWords(page.facts).length);
    }
    return gateVerdict(check.id, ctx, got.set, faults, [`${fights} fight pages, the most words at rest ${most} against ${budget}`]);
  },
};

export default check;
