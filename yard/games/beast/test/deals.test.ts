// The Beast's deals (deals/): every file of the folder is listed, each applies to the pack and starts a run that names it, and
// every rule that asks for a deal asks for one there is.

import { describe, expect, it } from "vitest";
import { contentHash, dealsOf, gameForRun, newRun, observe, playsDeal, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

describe("the deals", () => {

  it.each(dealsOf(game))("$name plays the pack its file sets, and the run names it", (deal) => {
    const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: deal.tuning });
    expect(state.run.tuning).toBe(`deal-${deal.id}`);
    const played = gameForRun(game, state.run);
    expect(playsDeal(played, deal.id)).toBe(true);
    expect(contentHash(played.content)).toBe(state.contentHash);
    expect(state.contentHash).not.toBe(contentHash(game.content));
    expect(observe(played, state).run.tuning).toMatchObject({ title: deal.name, deal: deal.face });
  });
});
