// What the act's fights cost a deck, as the route chain asks it (src/route-loss.ts): the last fight is the one the stops
// walked past have made it, each of them, once.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { BOT_DEFAULTS } from "../src/index.ts";
import type { LossDist, Passed } from "../src/route-chain.ts";
import { RouteLoss } from "../src/route-loss.ts";
import { TrialCache, runTrials, t2Pilot, trialSet, trialsOf } from "../src/trials.ts";
import { HARD, LOOSE, game } from "../../../games/stub-map/content/plan.ts";

const fresh = newRun(game, { seed: seed(5), difficulty: "regular" });
/** Health enough to live through the last fight whoever joins it, so its cost tells how many did. */
const state: GameState = { ...fresh, run: { ...fresh.run, hp: 2000, maxHp: 2000 } };

/** What the last fight of `g` costs the deck, by the stops walked past. */
function lastFight(g: Game): (...passed: Passed[]) => LossDist {
  const set = trialSet(g, state);
  const trials = trialsOf(g, set, t2Pilot(g, BOT_DEFAULTS), { cache: new TrialCache() });
  const loss = new RouteLoss(g, { state, set, samples: 4, play: (option, k, of) => runTrials(trials, state, option, k, of) });
  return (...passed) => loss.of({ tier: "boss", passed });
}
const boss = lastFight(game);

const cost = (d: LossDist): number => d.costs.reduce((a, [hp, p]) => a + hp * p, 0);
const hard = (i: number): Passed => ({ kind: "hard", case: HARD[i]! });

describe("the last fight, by the stops walked past", () => {
  it("costs more for each hard fight walked past, whether the map names it or not", () => {
    // In this pack each hard fight left behind joins the last one, all of them the same foe.
    const [none, one, two] = [boss(), boss(hard(0)), boss(hard(0), hard(1))];
    for (const d of [none, one, two]) expect(d.lost).toBe(0);
    expect(cost(one)).toBeGreaterThan(cost(none));
    expect(cost(two)).toBeGreaterThan(cost(one));
    // Not named, it is one of its kind that no other stop of the way is.
    expect(boss({ kind: "hard" })).toEqual(one);
    expect(boss(hard(0), { kind: "hard" })).toEqual(two);
    expect(boss({ kind: "hard" }, { kind: "hard" })).toEqual(two);
  });

  it("is another fight altogether where the content chooses it by what was walked past", () => {
    const [act] = game.content.acts;
    const chosen = lastFight({ ...game, content: { ...game.content, acts: [{ ...act!, boss: { ...act!.boss, variants: [{ when: [{ cond: "flag", flag: LOOSE[HARD[0]!]!, set: true }], case: HARD[0]! }] } }] } });
    expect(chosen()).toEqual(boss());
    expect(cost(chosen(hard(0)))).toBeLessThan(cost(chosen()));
    expect(chosen(hard(1))).toEqual(boss(hard(1)));
  });

  it("is as it was after stops that leave nothing behind", () => {
    expect(boss({ kind: "fight" })).toEqual(boss());
  });
});
